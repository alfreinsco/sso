<?php

namespace App\Http\Requests;

use App\Models\SsoApplication;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ApplicationExportRequest extends FormRequest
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
            'selection_mode' => ['nullable', Rule::in(['explicit', 'all'])],
            'selected_ids' => ['nullable', 'array'],
            'selected_ids.*' => ['integer', 'exists:sso_applications,id'],
            'excluded_ids' => ['nullable', 'array'],
            'excluded_ids.*' => ['integer', 'exists:sso_applications,id'],
        ];
    }
}
