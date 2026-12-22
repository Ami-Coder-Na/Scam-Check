<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Entity;
use App\Services\IdentifierNormalizer;
use Illuminate\Http\JsonResponse;

class EntityController extends Controller
{
    public function show(string $uid): JsonResponse
    {
        $entity = Entity::where('entity_uid', $uid)->firstOrFail();
        $entity->increment('search_count');

        $reports = $entity->reports()
            ->published()
            ->with('category:id,name_en,name_bn,slug')
            ->latest('published_at')
            ->get()
            ->map(fn ($r) => [
                'id' => $r->id,
                'tracking_id' => $r->tracking_id,
                'title' => $r->title,
                'slug' => $r->slug,
                'status' => $r->status,
                'district' => $r->district,
                'published_at' => $r->published_at,
                'category' => $r->category,
            ]);

        return response()->json([
            'entity' => [
                'entity_uid' => $entity->entity_uid,
                'name' => $entity->name,
                'entity_type' => $entity->entity_type,
                'masked_phone' => IdentifierNormalizer::maskPhone($entity->phone_number),
                'website_url' => $entity->website_url,
                'facebook_url' => $entity->facebook_url,
                'public_status' => $entity->public_status,
                'submitted_reports_count' => $entity->submitted_reports_count,
                'reviewed_reports_count' => $entity->reviewed_reports_count,
                'disputes_count' => $entity->disputes_count,
                'first_reported_at' => $entity->first_reported_at,
                'last_reported_at' => $entity->last_reported_at,
            ],
            'reports' => $reports,
        ]);
    }
}
