<?php

namespace App\Actions;

use App\Models\AuditEvent;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Context;

class RecordAuditEvent
{
    /**
     * @param  array<string, mixed>  $metadata
     */
    public function handle(
        string $action,
        ?User $actor = null,
        ?Model $target = null,
        array $metadata = [],
        ?Request $request = null,
    ): AuditEvent {
        $request ??= request();

        $event = new AuditEvent([
            'actor_id' => $actor?->getKey(),
            'action' => $action,
            'request_id' => Context::get('request_id'),
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'metadata' => $metadata,
        ]);

        if ($target !== null) {
            $event->target()->associate($target);
        }

        $event->save();

        return $event;
    }
}
