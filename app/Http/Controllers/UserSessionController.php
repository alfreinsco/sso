<?php

namespace App\Http\Controllers;

use App\Actions\RecordAuditEvent;
use App\Models\UserSession;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

class UserSessionController extends Controller
{
    public function destroy(Request $request, UserSession $session, RecordAuditEvent $audit): RedirectResponse
    {
        abort_unless((int) $session->user_id === (int) $request->user()->getKey(), 404);

        $isCurrent = hash_equals($request->session()->getId(), (string) $session->getKey());
        $session->delete();
        $audit->handle('session.revoked', $request->user(), $request->user(), [
            'session_id' => Str::mask((string) $session->getKey(), '*', 8),
            'current' => $isCurrent,
        ]);

        if ($isCurrent) {
            return redirect()->route('login')->with('success', 'Sesi saat ini berhasil diakhiri.');
        }

        return back()->with('success', 'Sesi berhasil diakhiri.');
    }

    /** @return array<string, mixed> */
    public static function serialize(UserSession $session, Request $request): array
    {
        return [
            'id' => $session->getKey(),
            'ipAddress' => $session->ip_address,
            'userAgent' => $session->user_agent,
            'lastActiveAt' => Carbon::createFromTimestamp($session->last_activity)->toIso8601String(),
            'current' => hash_equals($request->session()->getId(), (string) $session->getKey()),
        ];
    }
}
