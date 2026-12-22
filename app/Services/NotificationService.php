<?php

namespace App\Services;

use App\Models\AppNotification;

class NotificationService
{
    public static function notifyUser(
        ?int $userId,
        string $type,
        string $titleEn,
        string $titleBn,
        string $messageEn,
        string $messageBn,
        ?string $actionUrl = null,
        array $data = []
    ): ?AppNotification {
        if (!$userId) {
            return null;
        }

        return AppNotification::create([
            'user_id' => $userId,
            'type' => $type,
            'title_en' => $titleEn,
            'title_bn' => $titleBn,
            'message_en' => $messageEn,
            'message_bn' => $messageBn,
            'action_url' => $actionUrl,
            'data' => $data,
        ]);
    }
}
