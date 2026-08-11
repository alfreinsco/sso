<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSsoApplicationRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('application')) ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:2000'],
            'platform' => ['required', Rule::in(['web', 'mobile'])],
            'protocol' => ['required', Rule::in(['oidc', 'oauth2'])],
            'environment' => ['required', Rule::in(['production', 'staging', 'development'])],
            'client_type' => ['required', Rule::in(['public', 'confidential'])],
            'device_flow_enabled' => ['required', 'boolean'],
            'redirect_uris' => ['required', 'array', 'min:1', 'max:10'],
            'redirect_uris.*' => ['required', 'distinct', 'url:http,https', 'max:2048'],
            'allowed_scopes' => ['required', 'array', 'min:1'],
            'allowed_scopes.*' => ['required', 'distinct', Rule::in(['openid', 'profile', 'email', 'roles', 'apps:read', 'sessions:read'])],
            'owner_name' => ['required', 'string', 'max:100'],
            'owner_email' => ['required', 'email:rfc', 'max:255'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'device_flow_enabled' => $this->boolean('device_flow_enabled'),
            'owner_email' => mb_strtolower(trim((string) $this->input('owner_email'))),
        ]);
    }
}
