<?php

namespace App\Http\Requests;

use App\Models\SsoApplication;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ApplicationIndexRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->can('viewAny', SsoApplication::class) ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(['active', 'maintenance', 'inactive'])],
            'platform' => ['nullable', Rule::in(['web', 'mobile'])],
            'protocol' => ['nullable', Rule::in(['oidc', 'oauth2', 'saml'])],
            'environment' => ['nullable', Rule::in(['production', 'staging', 'development'])],
            'sort' => ['nullable', Rule::in(['name', 'platform', 'protocol', 'status', 'last_used_at', 'successful_logins_24h'])],
            'direction' => ['nullable', Rule::in(['asc', 'desc'])],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'between:5,100'],
            'visible_columns' => ['nullable', 'string', 'max:255'],
        ];
    }
}
