<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    protected $fillable = [
        'name_en',
        'name_bn',
        'slug',
        'icon',
        'description_en',
        'description_bn',
        'warning_signs_en',
        'warning_signs_bn',
        'prevention_tips_en',
        'prevention_tips_bn',
        'is_active',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'warning_signs_en' => 'array',
            'warning_signs_bn' => 'array',
            'prevention_tips_en' => 'array',
            'prevention_tips_bn' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function subcategories(): HasMany
    {
        return $this->hasMany(Subcategory::class)->orderBy('sort_order');
    }

    public function reports(): HasMany
    {
        return $this->hasMany(Report::class);
    }
}
