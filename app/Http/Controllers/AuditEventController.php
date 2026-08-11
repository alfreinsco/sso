<?php

namespace App\Http\Controllers;

use App\Http\Requests\AuditEventIndexRequest;
use App\Models\AuditEvent;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Inertia\Inertia;
use Inertia\Response;

class AuditEventController extends Controller
{
    public function __invoke(AuditEventIndexRequest $request): Response
    {
        $filters = $request->validated();
        $sort = $filters['sort'] ?? 'created_at';
        $direction = $filters['direction'] ?? 'desc';

        $events = AuditEvent::query()
            ->with('actor:id,name,email')
            ->when($filters['search'] ?? null, function (Builder $query, string $search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $query->where('action', 'like', "%{$search}%")
                        ->orWhere('ip_address', 'like', "%{$search}%")
                        ->orWhereHas('actor', fn (Builder $actor) => $actor
                            ->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%"));
                });
            })
            ->when($filters['action'] ?? null, fn (Builder $query, string $action) => $query->where('action', $action))
            ->when($filters['actor_id'] ?? null, fn (Builder $query, int $actorId) => $query->where('actor_id', $actorId))
            ->when($filters['from'] ?? null, fn (Builder $query, string $from) => $query->whereDate('created_at', '>=', $from))
            ->when($filters['to'] ?? null, fn (Builder $query, string $to) => $query->whereDate('created_at', '<=', $to))
            ->orderBy($sort, $direction)
            ->paginate((int) ($filters['per_page'] ?? 25))
            ->withQueryString()
            ->through(fn (AuditEvent $event): array => [
                'id' => $event->getKey(),
                'action' => $event->action,
                'actor' => $event->actor ? ['name' => $event->actor->name, 'email' => $event->actor->email] : null,
                'targetType' => $event->target_type ? class_basename($event->target_type) : null,
                'targetId' => $event->target_id,
                'ipAddress' => $event->ip_address,
                'requestId' => $event->request_id,
                'metadata' => $event->metadata,
                'createdAt' => $event->created_at?->toIso8601String(),
            ]);

        return Inertia::render('audit/index', [
            'events' => $events,
            'filters' => [
                'search' => $filters['search'] ?? '',
                'action' => $filters['action'] ?? '',
                'actor_id' => $filters['actor_id'] ?? '',
                'from' => $filters['from'] ?? '',
                'to' => $filters['to'] ?? '',
                'sort' => $sort,
                'direction' => $direction,
                'per_page' => (int) ($filters['per_page'] ?? 25),
            ],
            'actors' => User::query()->orderBy('name')->get(['id', 'name', 'email']),
            'actions' => AuditEvent::query()->distinct()->orderBy('action')->pluck('action'),
        ]);
    }
}
