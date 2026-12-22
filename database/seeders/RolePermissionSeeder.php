<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        $rolesData = [
            ['name' => 'user', 'display_name_en' => 'Registered User', 'display_name_bn' => 'নিবন্ধিত ব্যবহারকারী', 'description' => 'Standard community member'],
            ['name' => 'moderator', 'display_name_en' => 'Moderator', 'display_name_bn' => 'মডারেটর', 'description' => 'Reviews reports, evidence, and community comments'],
            ['name' => 'admin', 'display_name_en' => 'Administrator', 'display_name_bn' => 'অ্যাডমিন', 'description' => 'Manages reports, categories, users, disputes, and blog'],
            ['name' => 'super_admin', 'display_name_en' => 'Super Administrator', 'display_name_bn' => 'সুপার অ্যাডমিন', 'description' => 'Full system access, logs, security, and staff roles'],
        ];

        $roles = [];
        foreach ($rolesData as $r) {
            $roles[$r['name']] = Role::updateOrCreate(['name' => $r['name']], $r);
        }

        $permissionsList = [
            ['name' => 'reports.review', 'group' => 'reports', 'description' => 'Review pending reports'],
            ['name' => 'reports.approve', 'group' => 'reports', 'description' => 'Approve and publish reports'],
            ['name' => 'reports.reject', 'group' => 'reports', 'description' => 'Reject or remove reports'],
            ['name' => 'reports.edit_public', 'group' => 'reports', 'description' => 'Edit public-facing report fields'],
            ['name' => 'evidence.view_private', 'group' => 'evidence', 'description' => 'View private evidence files'],
            ['name' => 'evidence.approve_public', 'group' => 'evidence', 'description' => 'Approve evidence for public gallery'],
            ['name' => 'entities.manage', 'group' => 'entities', 'description' => 'Create, merge, and link entities'],
            ['name' => 'categories.manage', 'group' => 'categories', 'description' => 'Manage scam categories'],
            ['name' => 'disputes.manage', 'group' => 'disputes', 'description' => 'Handle disputes, appeals, and corrections'],
            ['name' => 'articles.manage', 'group' => 'articles', 'description' => 'Create and publish awareness articles'],
            ['name' => 'users.manage', 'group' => 'users', 'description' => 'Manage user accounts'],
            ['name' => 'staff.manage', 'group' => 'system', 'description' => 'Assign moderator/admin roles'],
            ['name' => 'settings.manage', 'group' => 'system', 'description' => 'Configure website settings'],
            ['name' => 'audit_logs.view', 'group' => 'system', 'description' => 'View system audit logs'],
        ];

        $permIds = [];
        foreach ($permissionsList as $p) {
            $perm = Permission::updateOrCreate(['name' => $p['name']], $p);
            $permIds[$p['name']] = $perm->id;
        }

        $roles['moderator']->permissions()->sync([
            $permIds['reports.review'],
            $permIds['reports.approve'],
            $permIds['reports.reject'],
            $permIds['reports.edit_public'],
            $permIds['evidence.view_private'],
            $permIds['evidence.approve_public'],
            $permIds['entities.manage'],
            $permIds['disputes.manage'],
        ]);

        $roles['admin']->permissions()->sync([
            $permIds['reports.review'],
            $permIds['reports.approve'],
            $permIds['reports.reject'],
            $permIds['reports.edit_public'],
            $permIds['evidence.view_private'],
            $permIds['evidence.approve_public'],
            $permIds['entities.manage'],
            $permIds['categories.manage'],
            $permIds['disputes.manage'],
            $permIds['articles.manage'],
            $permIds['users.manage'],
        ]);

        $roles['super_admin']->permissions()->sync(array_values($permIds));

        $superAdmin = User::updateOrCreate(
            ['email' => 'superadmin@scamcheckbd.org'],
            [
                'name' => 'System Super Admin',
                'password' => Hash::make('ScamCheck@2026!'),
                'phone' => '+8801700000001',
                'locale' => 'bn',
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );
        $superAdmin->roles()->syncWithoutDetaching([$roles['super_admin']->id]);

        $moderator = User::updateOrCreate(
            ['email' => 'moderator@scamcheckbd.org'],
            [
                'name' => 'Trust & Safety Moderator',
                'password' => Hash::make('Moderator@2026!'),
                'phone' => '+8801700000002',
                'locale' => 'bn',
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );
        $moderator->roles()->syncWithoutDetaching([$roles['moderator']->id]);

        $demoUser = User::updateOrCreate(
            ['email' => 'citizen@scamcheckbd.org'],
            [
                'name' => 'Tariqul Islam',
                'password' => Hash::make('Citizen@2026!'),
                'phone' => '+8801711000003',
                'locale' => 'bn',
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );
        $demoUser->roles()->syncWithoutDetaching([$roles['user']->id]);
    }
}
