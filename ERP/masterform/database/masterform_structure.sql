/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

DROP TABLE IF EXISTS `abilities`;
DROP TABLE IF EXISTS `assigned_roles`;
DROP TABLE IF EXISTS `audits`;
DROP TABLE IF EXISTS `barangays`;
DROP TABLE IF EXISTS `cities`;
DROP TABLE IF EXISTS `districts`;
DROP TABLE IF EXISTS `facilities`;
DROP TABLE IF EXISTS `facility_hpp`;
DROP TABLE IF EXISTS `facility_reports_officers`;
DROP TABLE IF EXISTS `facility_reports_usage_purposes`;
DROP TABLE IF EXISTS `facility_reports_usages`;
DROP TABLE IF EXISTS `facility_staff`;
DROP TABLE IF EXISTS `facility_staff_admin_roles`;
DROP TABLE IF EXISTS `facility_staff_credentials`;
DROP TABLE IF EXISTS `facility_statuses`;
DROP TABLE IF EXISTS `facility_tech`;
DROP TABLE IF EXISTS `facility_trainings`;
DROP TABLE IF EXISTS `failed_jobs`;
DROP TABLE IF EXISTS `finance_billings`;
DROP TABLE IF EXISTS `finance_payments`;
DROP TABLE IF EXISTS `finances`;
DROP TABLE IF EXISTS `lib_admin_roles`;
DROP TABLE IF EXISTS `lib_data`;
DROP TABLE IF EXISTS `lib_data_providers`;
DROP TABLE IF EXISTS `lib_device_brands`;
DROP TABLE IF EXISTS `lib_device_types`;
DROP TABLE IF EXISTS `lib_eclaims`;
DROP TABLE IF EXISTS `lib_facilities`;
DROP TABLE IF EXISTS `lib_facility_classifications`;
DROP TABLE IF EXISTS `lib_facility_reports_formats`;
DROP TABLE IF EXISTS `lib_facility_reports_frequencies`;
DROP TABLE IF EXISTS `lib_facility_reports_usage_purposes`;
DROP TABLE IF EXISTS `lib_facility_statuses`;
DROP TABLE IF EXISTS `lib_finance_categories`;
DROP TABLE IF EXISTS `lib_internet_providers`;
DROP TABLE IF EXISTS `lib_internets`;
DROP TABLE IF EXISTS `lib_log_categories`;
DROP TABLE IF EXISTS `lib_log_subcategories`;
DROP TABLE IF EXISTS `lib_moa_file_types`;
DROP TABLE IF EXISTS `lib_moa_statuses`;
DROP TABLE IF EXISTS `lib_movement_statuses`;
DROP TABLE IF EXISTS `lib_philhealth_programs`;
DROP TABLE IF EXISTS `lib_service_level_agreements`;
DROP TABLE IF EXISTS `lib_sla_times`;
DROP TABLE IF EXISTS `lib_staff_designation_types`;
DROP TABLE IF EXISTS `lib_staff_designations`;
DROP TABLE IF EXISTS `lib_statuses`;
DROP TABLE IF EXISTS `lib_suffix_names`;
DROP TABLE IF EXISTS `lib_systems`;
DROP TABLE IF EXISTS `lib_technical_versions`;
DROP TABLE IF EXISTS `lib_training_modules`;
DROP TABLE IF EXISTS `lib_training_programs`;
DROP TABLE IF EXISTS `lib_user_departments`;
DROP TABLE IF EXISTS `lib_user_statuses`;
DROP TABLE IF EXISTS `logs`;
DROP TABLE IF EXISTS `logs_comments`;
DROP TABLE IF EXISTS `migrations`;
DROP TABLE IF EXISTS `moa_gallery`;
DROP TABLE IF EXISTS `moa_movements`;
DROP TABLE IF EXISTS `moas`;
DROP TABLE IF EXISTS `municipalities`;
DROP TABLE IF EXISTS `municipality_health_officers`;
DROP TABLE IF EXISTS `municipality_mayors`;
DROP TABLE IF EXISTS `notifications`;
DROP TABLE IF EXISTS `oauth_access_tokens`;
DROP TABLE IF EXISTS `oauth_auth_codes`;
DROP TABLE IF EXISTS `oauth_clients`;
DROP TABLE IF EXISTS `oauth_device_codes`;
DROP TABLE IF EXISTS `oauth_personal_access_clients`;
DROP TABLE IF EXISTS `oauth_refresh_tokens`;
DROP TABLE IF EXISTS `password_reset_tokens`;
DROP TABLE IF EXISTS `permissions`;
DROP TABLE IF EXISTS `personal_access_tokens`;
DROP TABLE IF EXISTS `philhealth_credentials`;
DROP TABLE IF EXISTS `provinces`;
DROP TABLE IF EXISTS `regions`;
DROP TABLE IF EXISTS `roles`;
DROP TABLE IF EXISTS `self_updaters`;
DROP TABLE IF EXISTS `sub_municipalities`;
DROP TABLE IF EXISTS `technical_equipment`;
DROP TABLE IF EXISTS `technical_internets`;
DROP TABLE IF EXISTS `technical_mobile_data`;
DROP TABLE IF EXISTS `technicals`;
DROP TABLE IF EXISTS `ticket_images`;
DROP TABLE IF EXISTS `ticket_reporter_notifications`;
DROP TABLE IF EXISTS `training_modules`;
DROP TABLE IF EXISTS `untitled_table_79`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `wahtermelon_ticket_notes`;
DROP TABLE IF EXISTS `wahtermelon_tickets`;
CREATE TABLE `abilities` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity_id` bigint unsigned DEFAULT NULL,
  `entity_type` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `only_owned` tinyint(1) NOT NULL DEFAULT '0',
  `options` json DEFAULT NULL,
  `scope` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `abilities_scope_index` (`scope`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `assigned_roles` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `role_id` bigint unsigned NOT NULL,
  `entity_id` bigint unsigned NOT NULL,
  `entity_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `restricted_to_id` bigint unsigned DEFAULT NULL,
  `restricted_to_type` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `scope` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `assigned_roles_entity_index` (`entity_id`,`entity_type`,`scope`),
  KEY `assigned_roles_role_id_index` (`role_id`),
  KEY `assigned_roles_scope_index` (`scope`),
  CONSTRAINT `assigned_roles_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `audits` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_type` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `event` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `auditable_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `auditable_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `old_values` text COLLATE utf8mb4_unicode_ci,
  `new_values` text COLLATE utf8mb4_unicode_ci,
  `url` text COLLATE utf8mb4_unicode_ci,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` varchar(1023) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tags` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `audits_auditable_type_auditable_id_index` (`auditable_type`,`auditable_id`),
  KEY `audits_user_id_user_type_index` (`user_id`,`user_type`)
) ENGINE=InnoDB AUTO_INCREMENT=13929 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `barangays` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `psgc_10_digit_code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `geographic_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `geographic_id` bigint unsigned NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `urban_rural` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `population` bigint DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `barangays_code_unique` (`code`),
  UNIQUE KEY `barangays_psgc_10_digit_code_unique` (`psgc_10_digit_code`),
  KEY `barangays_geographic_type_geographic_id_index` (`geographic_type`,`geographic_id`)
) ENGINE=InnoDB AUTO_INCREMENT=42012 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cities` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `psgc_10_digit_code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `geographic_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `geographic_id` bigint unsigned NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `city_class` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `income_class` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `population` bigint DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `cities_code_unique` (`code`),
  UNIQUE KEY `cities_psgc_10_digit_code_unique` (`psgc_10_digit_code`),
  KEY `cities_geographic_type_geographic_id_index` (`geographic_type`,`geographic_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `districts` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `psgc_10_digit_code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `region_id` bigint unsigned NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `population` bigint DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `districts_code_unique` (`code`),
  UNIQUE KEY `districts_psgc_10_digit_code_unique` (`psgc_10_digit_code`),
  KEY `districts_region_id_foreign` (`region_id`),
  CONSTRAINT `districts_region_id_foreign` FOREIGN KEY (`region_id`) REFERENCES `regions` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `facilities` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `record_id` bigint NOT NULL,
  `update_request` tinyint(1) DEFAULT NULL,
  `server_version` bigint unsigned DEFAULT NULL,
  `address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `facility_email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gida` tinyint(1) DEFAULT '0',
  `barangay_count` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `population_count` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `income_class` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `facility_classification` bigint unsigned NOT NULL,
  `hpp_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tech_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `facility_location` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `special` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `facilities_record_id_unique` (`record_id`),
  UNIQUE KEY `facilities_code_unique` (`code`),
  UNIQUE KEY `facilities_facility_email_unique` (`facility_email`),
  KEY `facilities_server_version_foreign` (`server_version`),
  KEY `facilities_facility_classification_foreign` (`facility_classification`),
  KEY `facilities_hpp_id_foreign` (`hpp_id`),
  KEY `facilities_tech_id_foreign` (`tech_id`),
  KEY `facilities_user_id_index` (`user_id`),
  KEY `facilities_special_index` (`special`),
  CONSTRAINT `facilities_code_foreign` FOREIGN KEY (`code`) REFERENCES `lib_facilities` (`code`),
  CONSTRAINT `facilities_facility_classification_foreign` FOREIGN KEY (`facility_classification`) REFERENCES `lib_facility_classifications` (`id`),
  CONSTRAINT `facilities_hpp_id_foreign` FOREIGN KEY (`hpp_id`) REFERENCES `users` (`id`),
  CONSTRAINT `facilities_server_version_foreign` FOREIGN KEY (`server_version`) REFERENCES `lib_systems` (`id`),
  CONSTRAINT `facilities_tech_id_foreign` FOREIGN KEY (`tech_id`) REFERENCES `users` (`id`),
  CONSTRAINT `facilities_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `facility_hpp` (
  `facility_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`facility_id`,`user_id`),
  KEY `facility_hpp_user_id_foreign` (`user_id`),
  CONSTRAINT `facility_hpp_facility_id_foreign` FOREIGN KEY (`facility_id`) REFERENCES `facilities` (`id`) ON DELETE CASCADE,
  CONSTRAINT `facility_hpp_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `facility_reports_officers` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reports_usage_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `officer_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `designation` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `facility_reports_officers_reports_usage_id_foreign` (`reports_usage_id`),
  KEY `facility_reports_officers_user_id_index` (`user_id`),
  CONSTRAINT `facility_reports_officers_reports_usage_id_foreign` FOREIGN KEY (`reports_usage_id`) REFERENCES `facility_reports_usages` (`id`) ON DELETE CASCADE,
  CONSTRAINT `facility_reports_officers_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `facility_reports_usage_purposes` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reports_usage_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `update_request` tinyint(1) DEFAULT NULL,
  `purpose_doh_compliance` tinyint(1) NOT NULL DEFAULT '0',
  `purpose_pho_compliance` tinyint(1) NOT NULL DEFAULT '0',
  `purpose_philhealth_compliance` tinyint(1) NOT NULL DEFAULT '0',
  `purpose_local_health_board` tinyint(1) NOT NULL DEFAULT '0',
  `purpose_planning` tinyint(1) NOT NULL DEFAULT '0',
  `purpose_academic_research` tinyint(1) NOT NULL DEFAULT '0',
  `purpose_others` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `format_paper_printed` tinyint(1) NOT NULL DEFAULT '0',
  `format_electronic_excel` tinyint(1) NOT NULL DEFAULT '0',
  `format_pdf` tinyint(1) NOT NULL DEFAULT '0',
  `format_google_sheet` tinyint(1) NOT NULL DEFAULT '0',
  `format_others` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `frequency_daily` tinyint(1) NOT NULL DEFAULT '0',
  `frequency_weekly` tinyint(1) NOT NULL DEFAULT '0',
  `frequency_monthly` tinyint(1) NOT NULL DEFAULT '0',
  `frequency_quarterly` tinyint(1) NOT NULL DEFAULT '0',
  `frequency_yearly` tinyint(1) NOT NULL DEFAULT '0',
  `frequency_as_need_arises` tinyint(1) NOT NULL DEFAULT '0',
  `data_updated` tinyint(1) DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `facility_reports_usage_purposes_reports_usage_id_foreign` (`reports_usage_id`),
  KEY `facility_reports_usage_purposes_user_id_index` (`user_id`),
  CONSTRAINT `facility_reports_usage_purposes_reports_usage_id_foreign` FOREIGN KEY (`reports_usage_id`) REFERENCES `facility_reports_usages` (`id`) ON DELETE CASCADE,
  CONSTRAINT `facility_reports_usage_purposes_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `facility_reports_usages` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `facility_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `system_usage` tinyint(1) DEFAULT NULL,
  `remarks` text COLLATE utf8mb4_unicode_ci,
  `report_date` date NOT NULL,
  `mayor_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `survey_status` tinyint(1) NOT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `facility_reports_usages_facility_id_index` (`facility_id`),
  KEY `facility_reports_usages_user_id_index` (`user_id`),
  CONSTRAINT `facility_reports_usages_facility_id_foreign` FOREIGN KEY (`facility_id`) REFERENCES `facilities` (`id`),
  CONSTRAINT `facility_reports_usages_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `facility_staff` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `facility_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `last_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `first_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `middle_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `suffix_name` char(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `designation` bigint unsigned NOT NULL,
  `contact_number` varchar(13) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `point_person` tinyint NOT NULL DEFAULT '0',
  `status` tinyint NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `update_request` tinyint(1) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `facility_staff_email_unique` (`email`),
  KEY `facility_staff_designation_foreign` (`designation`),
  KEY `facility_staff_suffix_name_foreign` (`suffix_name`),
  KEY `facility_staff_facility_id_index` (`facility_id`),
  KEY `facility_staff_user_id_foreign` (`user_id`),
  CONSTRAINT `facility_staff_designation_foreign` FOREIGN KEY (`designation`) REFERENCES `lib_staff_designations` (`id`),
  CONSTRAINT `facility_staff_facility_id_foreign` FOREIGN KEY (`facility_id`) REFERENCES `facilities` (`id`),
  CONSTRAINT `facility_staff_suffix_name_foreign` FOREIGN KEY (`suffix_name`) REFERENCES `lib_suffix_names` (`code`),
  CONSTRAINT `facility_staff_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `facility_staff_admin_roles` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `facility_staff_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `update_request` tinyint(1) DEFAULT NULL,
  `admin_roles_id` bigint unsigned NOT NULL,
  `designation_type` bigint unsigned DEFAULT NULL,
  `designation_type_other` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `facility_staff_admin_roles_facility_staff_id_foreign` (`facility_staff_id`),
  KEY `facility_staff_admin_roles_admin_roles_id_foreign` (`admin_roles_id`),
  KEY `facility_staff_admin_roles_designation_type_foreign` (`designation_type`),
  KEY `facility_staff_admin_roles_user_id_foreign` (`user_id`),
  CONSTRAINT `facility_staff_admin_roles_admin_roles_id_foreign` FOREIGN KEY (`admin_roles_id`) REFERENCES `lib_admin_roles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `facility_staff_admin_roles_designation_type_foreign` FOREIGN KEY (`designation_type`) REFERENCES `lib_staff_designation_types` (`id`),
  CONSTRAINT `facility_staff_admin_roles_facility_staff_id_foreign` FOREIGN KEY (`facility_staff_id`) REFERENCES `facility_staff` (`id`) ON DELETE CASCADE,
  CONSTRAINT `facility_staff_admin_roles_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `facility_staff_credentials` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `facility_staff_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `update_request` tinyint(1) DEFAULT NULL,
  `credentials_date` date NOT NULL,
  `credentials_id` bigint unsigned NOT NULL,
  `credentials_status` bigint unsigned NOT NULL,
  `doh` tinyint(1) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `facility_staff_credentials_facility_staff_id_foreign` (`facility_staff_id`),
  KEY `facility_staff_credentials_credentials_id_foreign` (`credentials_id`),
  KEY `facility_staff_credentials_credentials_status_foreign` (`credentials_status`),
  KEY `facility_staff_credentials_user_id_foreign` (`user_id`),
  CONSTRAINT `facility_staff_credentials_credentials_id_foreign` FOREIGN KEY (`credentials_id`) REFERENCES `lib_philhealth_programs` (`id`) ON DELETE CASCADE,
  CONSTRAINT `facility_staff_credentials_credentials_status_foreign` FOREIGN KEY (`credentials_status`) REFERENCES `lib_statuses` (`id`) ON DELETE CASCADE,
  CONSTRAINT `facility_staff_credentials_facility_staff_id_foreign` FOREIGN KEY (`facility_staff_id`) REFERENCES `facility_staff` (`id`) ON DELETE CASCADE,
  CONSTRAINT `facility_staff_credentials_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `facility_statuses` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `facility_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status_id` bigint unsigned NOT NULL,
  `date` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `facility_statuses_status_id_foreign` (`status_id`),
  KEY `facility_statuses_facility_id_index` (`facility_id`),
  CONSTRAINT `facility_statuses_facility_id_foreign` FOREIGN KEY (`facility_id`) REFERENCES `facilities` (`id`),
  CONSTRAINT `facility_statuses_status_id_foreign` FOREIGN KEY (`status_id`) REFERENCES `lib_facility_statuses` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `facility_tech` (
  `facility_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`facility_id`,`user_id`),
  KEY `facility_tech_user_id_foreign` (`user_id`),
  CONSTRAINT `facility_tech_facility_id_foreign` FOREIGN KEY (`facility_id`) REFERENCES `facilities` (`id`) ON DELETE CASCADE,
  CONSTRAINT `facility_tech_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `facility_trainings` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `facility_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `system_id` bigint unsigned NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `facility_trainings_system_id_foreign` (`system_id`),
  KEY `facility_trainings_facility_id_index` (`facility_id`),
  KEY `facility_trainings_start_date_index` (`start_date`),
  KEY `facility_trainings_end_date_index` (`end_date`),
  CONSTRAINT `facility_trainings_facility_id_foreign` FOREIGN KEY (`facility_id`) REFERENCES `facilities` (`id`),
  CONSTRAINT `facility_trainings_system_id_foreign` FOREIGN KEY (`system_id`) REFERENCES `lib_systems` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `failed_jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `finance_billings` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `finance_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category_id` bigint unsigned DEFAULT NULL,
  `accreditation_id` bigint unsigned DEFAULT NULL,
  `amount` bigint NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `finance_billings_category_id_foreign` (`category_id`),
  KEY `finance_billings_accreditation_id_foreign` (`accreditation_id`),
  KEY `finance_billings_user_id_index` (`user_id`),
  KEY `finance_billings_finance_id_index` (`finance_id`),
  CONSTRAINT `finance_billings_accreditation_id_foreign` FOREIGN KEY (`accreditation_id`) REFERENCES `lib_philhealth_programs` (`id`),
  CONSTRAINT `finance_billings_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `lib_finance_categories` (`id`),
  CONSTRAINT `finance_billings_finance_id_foreign` FOREIGN KEY (`finance_id`) REFERENCES `finances` (`id`),
  CONSTRAINT `finance_billings_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `finance_payments` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `finance_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `finance_billing_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `paid_amount` bigint DEFAULT NULL,
  `tax_amount` bigint DEFAULT NULL,
  `amount_received` bigint NOT NULL,
  `date` date NOT NULL,
  `remarks` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `finance_payments_finance_id_index` (`finance_id`),
  KEY `finance_payments_user_id_index` (`user_id`),
  KEY `finance_payments_finance_billing_id_index` (`finance_billing_id`),
  CONSTRAINT `finance_payments_finance_billing_id_foreign` FOREIGN KEY (`finance_billing_id`) REFERENCES `finance_billings` (`id`),
  CONSTRAINT `finance_payments_finance_id_foreign` FOREIGN KEY (`finance_id`) REFERENCES `finances` (`id`),
  CONSTRAINT `finance_payments_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `finances` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `facility_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `moa_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `remarks` text COLLATE utf8mb4_unicode_ci,
  `status` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `finances_facility_id_index` (`facility_id`),
  KEY `finances_user_id_index` (`user_id`),
  KEY `finances_moa_id_index` (`moa_id`),
  CONSTRAINT `finances_facility_id_foreign` FOREIGN KEY (`facility_id`) REFERENCES `facilities` (`id`),
  CONSTRAINT `finances_moa_id_foreign` FOREIGN KEY (`moa_id`) REFERENCES `moas` (`id`),
  CONSTRAINT `finances_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_admin_roles` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_data` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_data_providers` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_device_brands` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `router` int unsigned NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_device_types` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_eclaims` (
  `code` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `eclaims` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_facilities` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `short_code` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `facility_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `region_code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `province_code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `municipality_code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `barangay_code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `lib_facilities_code_unique` (`code`),
  UNIQUE KEY `lib_facilities_short_code_unique` (`short_code`)
) ENGINE=InnoDB AUTO_INCREMENT=41780 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_facility_classifications` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_facility_reports_formats` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_facility_reports_frequencies` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_facility_reports_usage_purposes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_facility_statuses` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_finance_categories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  `active` int unsigned DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_internet_providers` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_internets` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_log_categories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_log_subcategories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_moa_file_types` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_moa_statuses` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_movement_statuses` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_philhealth_programs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reqs` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_service_level_agreements` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `reason` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `priority_level` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_required` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `lib_service_level_agreements_priority_level_foreign` (`priority_level`),
  CONSTRAINT `lib_service_level_agreements_priority_level_foreign` FOREIGN KEY (`priority_level`) REFERENCES `lib_sla_times` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_sla_times` (
  `code` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `estimated_time` int unsigned NOT NULL,
  `color` varchar(7) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_staff_designation_types` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_staff_designations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_statuses` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status_color` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_suffix_names` (
  `code` char(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_systems` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_technical_versions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_training_modules` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_training_programs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_user_departments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lib_user_statuses` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=70 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `logs` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `facility_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reporter_user_id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reporter_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `start_date` datetime DEFAULT NULL,
  `close_by_user_id` char(26) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `end_date` datetime DEFAULT NULL,
  `department_id` bigint unsigned NOT NULL,
  `status_id` bigint unsigned NOT NULL,
  `category_id` bigint unsigned NOT NULL,
  `sub_category_id` bigint unsigned NOT NULL,
  `title` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `details` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `action_feedback` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `action_partner` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `logs_status_id_foreign` (`status_id`),
  KEY `logs_category_id_foreign` (`category_id`),
  KEY `logs_sub_category_id_foreign` (`sub_category_id`),
  KEY `logs_facility_id_index` (`facility_id`),
  KEY `logs_user_id_index` (`user_id`),
  KEY `logs_department_id_foreign` (`department_id`),
  KEY `logs_close_by_user_id_foreign` (`close_by_user_id`),
  CONSTRAINT `logs_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `lib_log_categories` (`id`),
  CONSTRAINT `logs_close_by_user_id_foreign` FOREIGN KEY (`close_by_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `logs_department_id_foreign` FOREIGN KEY (`department_id`) REFERENCES `lib_user_departments` (`id`),
  CONSTRAINT `logs_facility_id_foreign` FOREIGN KEY (`facility_id`) REFERENCES `facilities` (`id`),
  CONSTRAINT `logs_status_id_foreign` FOREIGN KEY (`status_id`) REFERENCES `lib_statuses` (`id`),
  CONSTRAINT `logs_sub_category_id_foreign` FOREIGN KEY (`sub_category_id`) REFERENCES `lib_log_subcategories` (`id`),
  CONSTRAINT `logs_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `logs_comments` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `logs_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `facility_user_id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `facility_user_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `comment` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=162 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `moa_gallery` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `moa_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `file_type` bigint unsigned NOT NULL,
  `url` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  KEY `moa_gallery_code_index` (`code`),
  KEY `moa_gallery_moa_id_index` (`moa_id`),
  KEY `moa_gallery_file_type_foreign` (`file_type`),
  CONSTRAINT `moa_gallery_code_foreign` FOREIGN KEY (`code`) REFERENCES `facilities` (`code`),
  CONSTRAINT `moa_gallery_file_type_foreign` FOREIGN KEY (`file_type`) REFERENCES `lib_moa_file_types` (`id`),
  CONSTRAINT `moa_gallery_moa_id_foreign` FOREIGN KEY (`moa_id`) REFERENCES `moas` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `moa_movements` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `moa_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `movement_status` bigint unsigned NOT NULL,
  `sent_date` date DEFAULT NULL,
  `received_date` date DEFAULT NULL,
  `sent_by` char(26) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sent_by_others` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `received_by` char(26) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `received_by_others` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tracking_number` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `final_transaction` tinyint(1) DEFAULT NULL,
  `remarks` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `sent_by_staff` char(26) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `received_by_staff` char(26) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `moa_movements_movement_status_foreign` (`movement_status`),
  KEY `moa_movements_sent_by_foreign` (`sent_by`),
  KEY `moa_movements_received_by_foreign` (`received_by`),
  KEY `moa_movements_moa_id_index` (`moa_id`),
  KEY `moa_movements_sent_by_staff_foreign` (`sent_by_staff`),
  KEY `moa_movements_received_by_staff_foreign` (`received_by_staff`),
  CONSTRAINT `moa_movements_moa_id_foreign` FOREIGN KEY (`moa_id`) REFERENCES `moas` (`id`),
  CONSTRAINT `moa_movements_movement_status_foreign` FOREIGN KEY (`movement_status`) REFERENCES `lib_movement_statuses` (`id`),
  CONSTRAINT `moa_movements_received_by_foreign` FOREIGN KEY (`received_by`) REFERENCES `users` (`id`),
  CONSTRAINT `moa_movements_received_by_staff_foreign` FOREIGN KEY (`received_by_staff`) REFERENCES `facility_staff` (`id`),
  CONSTRAINT `moa_movements_sent_by_foreign` FOREIGN KEY (`sent_by`) REFERENCES `users` (`id`),
  CONSTRAINT `moa_movements_sent_by_staff_foreign` FOREIGN KEY (`sent_by_staff`) REFERENCES `facility_staff` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `moas` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `facility_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `moa_status` tinyint(1) DEFAULT NULL,
  `no_file` tinyint(1) DEFAULT NULL,
  `backup` tinyint(1) NOT NULL,
  `request_date` date DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `notarial_date` date DEFAULT NULL,
  `expiry_date` date DEFAULT NULL,
  `invalid_moa` tinyint(1) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `mayor_signatory` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `health_officer_signatory` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  KEY `moas_facility_id_index` (`facility_id`),
  KEY `moas_mayor_signatory_foreign` (`mayor_signatory`),
  KEY `moas_health_officer_signatory_foreign` (`health_officer_signatory`),
  CONSTRAINT `moas_facility_id_foreign` FOREIGN KEY (`facility_id`) REFERENCES `facilities` (`id`),
  CONSTRAINT `moas_health_officer_signatory_foreign` FOREIGN KEY (`health_officer_signatory`) REFERENCES `municipality_health_officers` (`id`),
  CONSTRAINT `moas_mayor_signatory_foreign` FOREIGN KEY (`mayor_signatory`) REFERENCES `municipality_mayors` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `municipalities` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `psgc_10_digit_code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `geographic_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `geographic_id` bigint unsigned NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `geo_level` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `income_class` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `population` bigint DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `municipalities_code_unique` (`code`),
  UNIQUE KEY `municipalities_psgc_10_digit_code_unique` (`psgc_10_digit_code`),
  KEY `municipalities_geographic_type_geographic_id_index` (`geographic_type`,`geographic_id`)
) ENGINE=InnoDB AUTO_INCREMENT=1657 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `municipality_health_officers` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `municipality_code` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `facility_id` char(26) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `health_officer_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `start_date` datetime NOT NULL,
  `end_date` datetime DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `municipality_health_officers_user_id_index` (`user_id`),
  KEY `municipality_health_officers_municipality_code_index` (`municipality_code`),
  CONSTRAINT `municipality_health_officers_municipality_code_foreign` FOREIGN KEY (`municipality_code`) REFERENCES `municipalities` (`psgc_10_digit_code`),
  CONSTRAINT `municipality_health_officers_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `municipality_mayors` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `municipality_code` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `facility_id` char(26) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `mayor_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `start_date` datetime NOT NULL,
  `end_date` datetime NOT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `municipality_mayors_user_id_index` (`user_id`),
  KEY `municipality_mayors_municipality_code_index` (`municipality_code`),
  CONSTRAINT `municipality_mayors_municipality_code_foreign` FOREIGN KEY (`municipality_code`) REFERENCES `municipalities` (`psgc_10_digit_code`),
  CONSTRAINT `municipality_mayors_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `notifications` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `notifiable_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `notifiable_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `data` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `read_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `notifications_notifiable_type_notifiable_id_index` (`notifiable_type`,`notifiable_id`),
  KEY `notifications_notifiable_unread_index` (`notifiable_type`,`notifiable_id`,`read_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `oauth_access_tokens` (
  `id` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `client_id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `scopes` text COLLATE utf8mb4_unicode_ci,
  `revoked` tinyint(1) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `expires_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `oauth_access_tokens_user_id_index` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `oauth_auth_codes` (
  `id` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `client_id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `scopes` text COLLATE utf8mb4_unicode_ci,
  `revoked` tinyint(1) NOT NULL,
  `expires_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `oauth_auth_codes_user_id_index` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `oauth_clients` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `secret` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `provider` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `redirect` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `personal_access_client` tinyint(1) NOT NULL,
  `password_client` tinyint(1) NOT NULL,
  `revoked` tinyint(1) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `oauth_clients_user_id_index` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `oauth_device_codes` (
  `id` char(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `client_id` bigint unsigned NOT NULL,
  `user_code` char(8) COLLATE utf8mb4_unicode_ci NOT NULL,
  `scopes` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `revoked` tinyint(1) NOT NULL,
  `user_approved_at` datetime DEFAULT NULL,
  `last_polled_at` datetime DEFAULT NULL,
  `expires_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `oauth_device_codes_user_code_unique` (`user_code`),
  KEY `oauth_device_codes_user_id_index` (`user_id`),
  KEY `oauth_device_codes_client_id_index` (`client_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `oauth_personal_access_clients` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `client_id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `oauth_refresh_tokens` (
  `id` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `access_token_id` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `revoked` tinyint(1) NOT NULL,
  `expires_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `oauth_refresh_tokens_access_token_id_index` (`access_token_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` int DEFAULT NULL,
  `token` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `permissions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `ability_id` bigint unsigned NOT NULL,
  `entity_id` bigint unsigned DEFAULT NULL,
  `entity_type` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `forbidden` tinyint(1) NOT NULL DEFAULT '0',
  `scope` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `permissions_entity_index` (`entity_id`,`entity_type`,`scope`),
  KEY `permissions_ability_id_index` (`ability_id`),
  KEY `permissions_scope_index` (`scope`),
  CONSTRAINT `permissions_ability_id_foreign` FOREIGN KEY (`ability_id`) REFERENCES `abilities` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `personal_access_tokens` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tokenable_id` bigint unsigned NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `abilities` text COLLATE utf8mb4_unicode_ci,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `philhealth_credentials` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `update_request` tinyint(1) DEFAULT NULL,
  `facility_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `year` year NOT NULL,
  `category_id` bigint unsigned NOT NULL,
  `doh_status` bigint unsigned DEFAULT NULL,
  `doh_date` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `doh_date_end` date DEFAULT NULL,
  `doh_renewal_receipt_date` date DEFAULT NULL,
  `doh_receipt_number` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `doh_reason_non_renewal` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `accreditation_status` bigint unsigned DEFAULT NULL,
  `accreditation_date` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `accreditation_date_end` date DEFAULT NULL,
  `accreditation_renewal_receipt_date` date DEFAULT NULL,
  `accreditation_receipt_number` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `accreditation_reason_non_renewal` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cipher_keys` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cipher_keys_status` bigint unsigned DEFAULT NULL,
  `cipher_keys_date` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `filing_claims_status` bigint unsigned DEFAULT NULL,
  `accreditation_code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `pmcc_no` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `remarks` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `1` (`category_id`),
  KEY `philhealth_credentials_facility_id_index` (`facility_id`),
  KEY `philhealth_credentials_year_index` (`year`),
  KEY `philhealth_credentials_accreditation_code_index` (`accreditation_code`),
  KEY `philhealth_credentials_doh_status_foreign` (`doh_status`),
  KEY `philhealth_credentials_accreditation_status_foreign` (`accreditation_status`),
  KEY `philhealth_credentials_cipher_keys_status_foreign` (`cipher_keys_status`),
  KEY `philhealth_credentials_filing_claims_status_foreign` (`filing_claims_status`),
  KEY `philhealth_credentials_user_id_foreign` (`user_id`),
  CONSTRAINT `1` FOREIGN KEY (`category_id`) REFERENCES `lib_philhealth_programs` (`id`),
  CONSTRAINT `philhealth_credentials_accreditation_status_foreign` FOREIGN KEY (`accreditation_status`) REFERENCES `lib_statuses` (`id`),
  CONSTRAINT `philhealth_credentials_cipher_keys_status_foreign` FOREIGN KEY (`cipher_keys_status`) REFERENCES `lib_statuses` (`id`),
  CONSTRAINT `philhealth_credentials_doh_status_foreign` FOREIGN KEY (`doh_status`) REFERENCES `lib_statuses` (`id`),
  CONSTRAINT `philhealth_credentials_facility_id_foreign` FOREIGN KEY (`facility_id`) REFERENCES `facilities` (`id`),
  CONSTRAINT `philhealth_credentials_filing_claims_status_foreign` FOREIGN KEY (`filing_claims_status`) REFERENCES `lib_statuses` (`id`),
  CONSTRAINT `philhealth_credentials_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `provinces` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `psgc_10_digit_code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `region_id` bigint unsigned NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `income_class` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `population` bigint DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `provinces_code_unique` (`code`),
  UNIQUE KEY `provinces_psgc_10_digit_code_unique` (`psgc_10_digit_code`),
  KEY `provinces_region_id_foreign` (`region_id`),
  CONSTRAINT `provinces_region_id_foreign` FOREIGN KEY (`region_id`) REFERENCES `regions` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=102 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `regions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `psgc_10_digit_code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `population` bigint DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `regions_code_unique` (`code`),
  UNIQUE KEY `regions_psgc_10_digit_code_unique` (`psgc_10_digit_code`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `roles` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `scope` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `roles_name_unique` (`name`,`scope`),
  KEY `roles_scope_index` (`scope`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `self_updaters` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `facility_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `server_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` tinyint(1) DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `self_updaters_facility_id_index` (`facility_id`),
  CONSTRAINT `self_updaters_facility_id_foreign` FOREIGN KEY (`facility_id`) REFERENCES `facilities` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `sub_municipalities` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `psgc_10_digit_code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `city_id` bigint unsigned NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `population` bigint DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `sub_municipalities_code_unique` (`code`),
  UNIQUE KEY `sub_municipalities_psgc_10_digit_code_unique` (`psgc_10_digit_code`),
  KEY `sub_municipalities_city_id_foreign` (`city_id`),
  CONSTRAINT `sub_municipalities_city_id_foreign` FOREIGN KEY (`city_id`) REFERENCES `cities` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `technical_equipment` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `facility_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `update_request` tinyint(1) DEFAULT NULL,
  `date_acquired` date NOT NULL,
  `date_divested` date DEFAULT NULL,
  `device_type` bigint unsigned NOT NULL,
  `device_brand` bigint unsigned NOT NULL,
  `brand_others` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `device_specs` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `technical_equipment_device_brand_foreign` (`device_brand`),
  KEY `technical_equipment_facility_id_index` (`facility_id`),
  KEY `technical_equipment_user_id_index` (`user_id`),
  KEY `technical_equipment_date_acquired_index` (`date_acquired`),
  KEY `technical_equipment_device_type_index` (`device_type`),
  CONSTRAINT `technical_equipment_device_brand_foreign` FOREIGN KEY (`device_brand`) REFERENCES `lib_device_brands` (`id`),
  CONSTRAINT `technical_equipment_device_type_foreign` FOREIGN KEY (`device_type`) REFERENCES `lib_device_types` (`id`),
  CONSTRAINT `technical_equipment_facility_id_foreign` FOREIGN KEY (`facility_id`) REFERENCES `facilities` (`id`),
  CONSTRAINT `technical_equipment_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `technical_internets` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `technical_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `update_request` tinyint(1) DEFAULT NULL,
  `internet_id` bigint unsigned DEFAULT NULL,
  `internet_others` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `provider_id` bigint unsigned DEFAULT NULL,
  `provider_others` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `network_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `network_password` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `upload_speed` int NOT NULL,
  `download_speed` int NOT NULL,
  `ping` int NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `technical_internets_internet_id_foreign` (`internet_id`),
  KEY `technical_internets_provider_id_foreign` (`provider_id`),
  KEY `technical_internets_technical_id_index` (`technical_id`),
  KEY `technical_internets_user_id_index` (`user_id`),
  CONSTRAINT `technical_internets_internet_id_foreign` FOREIGN KEY (`internet_id`) REFERENCES `lib_internets` (`id`),
  CONSTRAINT `technical_internets_provider_id_foreign` FOREIGN KEY (`provider_id`) REFERENCES `lib_internet_providers` (`id`),
  CONSTRAINT `technical_internets_technical_id_foreign` FOREIGN KEY (`technical_id`) REFERENCES `technicals` (`id`),
  CONSTRAINT `technical_internets_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `technical_mobile_data` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `technical_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `update_request` tinyint(1) DEFAULT NULL,
  `data_id` bigint unsigned DEFAULT NULL,
  `data_others` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `provider_id` bigint unsigned DEFAULT NULL,
  `provider_others` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `upload_speed` int NOT NULL,
  `download_speed` int NOT NULL,
  `ping` int NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `technical_mobile_data_data_id_foreign` (`data_id`),
  KEY `technical_mobile_data_provider_id_foreign` (`provider_id`),
  KEY `technical_mobile_data_technical_id_index` (`technical_id`),
  KEY `technical_mobile_data_user_id_index` (`user_id`),
  CONSTRAINT `technical_mobile_data_data_id_foreign` FOREIGN KEY (`data_id`) REFERENCES `lib_data` (`id`),
  CONSTRAINT `technical_mobile_data_provider_id_foreign` FOREIGN KEY (`provider_id`) REFERENCES `lib_data_providers` (`id`),
  CONSTRAINT `technical_mobile_data_technical_id_foreign` FOREIGN KEY (`technical_id`) REFERENCES `technicals` (`id`),
  CONSTRAINT `technical_mobile_data_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `technicals` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `facility_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `update_request` tinyint(1) DEFAULT NULL,
  `system_id` bigint unsigned NOT NULL,
  `year` year NOT NULL,
  `server_password` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sql_password` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `remarks` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `technicals_system_id_foreign` (`system_id`),
  KEY `technicals_facility_id_index` (`facility_id`),
  KEY `technicals_user_id_index` (`user_id`),
  CONSTRAINT `technicals_facility_id_foreign` FOREIGN KEY (`facility_id`) REFERENCES `facilities` (`id`),
  CONSTRAINT `technicals_system_id_foreign` FOREIGN KEY (`system_id`) REFERENCES `lib_systems` (`id`),
  CONSTRAINT `technicals_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `ticket_images` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ticket_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ticket_spaces` text COLLATE utf8mb4_unicode_ci,
  `ticket_resolve` text COLLATE utf8mb4_unicode_ci,
  `opened_time` datetime DEFAULT NULL,
  `closed_time` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ticket_images_ticket_id_index` (`ticket_id`),
  CONSTRAINT `ticket_images_ticket_id_foreign` FOREIGN KEY (`ticket_id`) REFERENCES `wahtermelon_tickets` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `ticket_reporter_notifications` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reporter_user_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ticket_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ticket_completed',
  `data` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `read_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ticket_reporter_notifications_reporter_user_id_index` (`reporter_user_id`),
  KEY `ticket_reporter_notifications_ticket_id_index` (`ticket_id`),
  KEY `ticket_reporter_notifications_unread_index` (`reporter_user_id`,`read_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `training_modules` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `facility_training_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `module_id` bigint unsigned NOT NULL,
  `module_date` date NOT NULL,
  `status` tinyint(1) DEFAULT NULL,
  `hpp_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tech_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `training_modules_facility_training_id_foreign` (`facility_training_id`),
  KEY `training_modules_hpp_id_foreign` (`hpp_id`),
  KEY `training_modules_tech_id_foreign` (`tech_id`),
  CONSTRAINT `training_modules_facility_training_id_foreign` FOREIGN KEY (`facility_training_id`) REFERENCES `facility_trainings` (`id`),
  CONSTRAINT `training_modules_hpp_id_foreign` FOREIGN KEY (`hpp_id`) REFERENCES `users` (`id`),
  CONSTRAINT `training_modules_tech_id_foreign` FOREIGN KEY (`tech_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `untitled_table_79` (
  `id` int NOT NULL AUTO_INCREMENT,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `users` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `first_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `middle_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `suffix_name` char(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `mobile_number` varchar(13) COLLATE utf8mb4_unicode_ci NOT NULL,
  `employee_number` char(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `department_id` bigint unsigned NOT NULL,
  `admin` tinyint(1) NOT NULL DEFAULT '0',
  `status` tinyint(1) NOT NULL DEFAULT '0',
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`),
  KEY `users_department_id_foreign` (`department_id`),
  KEY `users_suffix_name_foreign` (`suffix_name`),
  CONSTRAINT `users_department_id_foreign` FOREIGN KEY (`department_id`) REFERENCES `lib_user_departments` (`id`),
  CONSTRAINT `users_suffix_name_foreign` FOREIGN KEY (`suffix_name`) REFERENCES `lib_suffix_names` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `wahtermelon_ticket_notes` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ticket_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `body` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `wahtermelon_ticket_notes_ticket_id_index` (`ticket_id`),
  KEY `wahtermelon_ticket_notes_user_id_index` (`user_id`),
  CONSTRAINT `wahtermelon_ticket_notes_ticket_id_foreign` FOREIGN KEY (`ticket_id`) REFERENCES `wahtermelon_tickets` (`id`) ON DELETE CASCADE,
  CONSTRAINT `wahtermelon_ticket_notes_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `wahtermelon_tickets` (
  `id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ticket_number` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `facility_id` char(26) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(26) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reporter_user_id` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reporter_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `opened_date` datetime NOT NULL,
  `close_by_user_id` char(26) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `end_date` datetime DEFAULT NULL,
  `status_id` bigint unsigned NOT NULL,
  `priority_level` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reason` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subject_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `type_of_claim` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `details` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `action_feedback` text COLLATE utf8mb4_unicode_ci,
  `initial_comment` text COLLATE utf8mb4_unicode_ci,
  `reporter_reply` text COLLATE utf8mb4_unicode_ci,
  `chat` json DEFAULT NULL,
  `cancellation_reason` text COLLATE utf8mb4_unicode_ci,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `wahtermelon_tickets_ticket_number_unique` (`ticket_number`),
  KEY `wahtermelon_tickets_close_by_user_id_foreign` (`close_by_user_id`),
  KEY `wahtermelon_tickets_status_id_foreign` (`status_id`),
  KEY `wahtermelon_tickets_priority_level_foreign` (`priority_level`),
  KEY `wahtermelon_tickets_facility_id_index` (`facility_id`),
  KEY `wahtermelon_tickets_user_id_index` (`user_id`),
  KEY `wahtermelon_tickets_reporter_user_id_index` (`reporter_user_id`),
  CONSTRAINT `wahtermelon_tickets_close_by_user_id_foreign` FOREIGN KEY (`close_by_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `wahtermelon_tickets_facility_id_foreign` FOREIGN KEY (`facility_id`) REFERENCES `facilities` (`id`),
  CONSTRAINT `wahtermelon_tickets_priority_level_foreign` FOREIGN KEY (`priority_level`) REFERENCES `lib_sla_times` (`code`),
  CONSTRAINT `wahtermelon_tickets_status_id_foreign` FOREIGN KEY (`status_id`) REFERENCES `lib_statuses` (`id`),
  CONSTRAINT `wahtermelon_tickets_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;