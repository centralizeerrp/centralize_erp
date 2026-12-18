CREATE DATABASE IF NOT EXISTS masterform
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE masterform;

CREATE TABLE lib_user_departments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NULL,
  `desc` VARCHAR(150) NOT NULL
);

CREATE TABLE lib_suffix_names (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `desc` VARCHAR(30) NOT NULL
);

CREATE TABLE lib_regions (
  psgc_10_digit_code VARCHAR(10) PRIMARY KEY,
  `desc` VARCHAR(150) NOT NULL
);

CREATE TABLE lib_provinces (
  psgc_10_digit_code VARCHAR(10) PRIMARY KEY,
  region_code VARCHAR(10) NOT NULL,
  `desc` VARCHAR(150) NOT NULL,
  CONSTRAINT fk_prov_region FOREIGN KEY (region_code) REFERENCES lib_regions(psgc_10_digit_code)
);

CREATE TABLE lib_municipalities (
  psgc_10_digit_code VARCHAR(10) PRIMARY KEY,
  province_code VARCHAR(10) NOT NULL,
  `desc` VARCHAR(150) NOT NULL,
  CONSTRAINT fk_muni_prov FOREIGN KEY (province_code) REFERENCES lib_provinces(psgc_10_digit_code)
);

CREATE TABLE lib_barangays (
  psgc_10_digit_code VARCHAR(10) PRIMARY KEY,
  municipality_code VARCHAR(10) NOT NULL,
  `desc` VARCHAR(150) NOT NULL,
  CONSTRAINT fk_brgy_muni FOREIGN KEY (municipality_code) REFERENCES lib_municipalities(psgc_10_digit_code)
);

CREATE TABLE lib_systems (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `desc` VARCHAR(100) NOT NULL
);

CREATE TABLE lib_facility_classifications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `desc` VARCHAR(100) NOT NULL
);

CREATE TABLE lib_statuses (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  scope VARCHAR(50) NULL COMMENT 'e.g. facility, log, ticket, accreditation, user',
  `desc` VARCHAR(100) NOT NULL
);

CREATE TABLE lib_staff_designations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `desc` VARCHAR(150) NOT NULL
);

CREATE TABLE lib_admin_roles (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `desc` VARCHAR(100) NOT NULL
);

CREATE TABLE lib_philhealth_programs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `desc` VARCHAR(150) NOT NULL
);

CREATE TABLE lib_finance_categories (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `desc` VARCHAR(150) NOT NULL
);

CREATE TABLE lib_moa_types (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `desc` VARCHAR(100) NOT NULL
);

CREATE TABLE lib_movement_statuses (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `desc` VARCHAR(100) NOT NULL
);

CREATE TABLE lib_log_categories (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `desc` VARCHAR(150) NOT NULL
);

CREATE TABLE lib_log_subcategories (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_id BIGINT UNSIGNED NOT NULL,
  `desc` VARCHAR(150) NOT NULL,
  CONSTRAINT fk_log_subcat_cat FOREIGN KEY (category_id) REFERENCES lib_log_categories(id)
);

CREATE TABLE lib_training_modules (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  system_id BIGINT UNSIGNED NULL,
  `desc` VARCHAR(150) NOT NULL,
  CONSTRAINT fk_train_mod_sys FOREIGN KEY (system_id) REFERENCES lib_systems(id)
);

CREATE TABLE lib_device_types (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `desc` VARCHAR(100) NOT NULL COMMENT '1=Desktop, 2=Tablet, 3=Laptop, 4=Router'
);

CREATE TABLE lib_device_brands (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `desc` VARCHAR(100) NOT NULL
);

CREATE TABLE lib_internet_types (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `desc` VARCHAR(100) NOT NULL
);

CREATE TABLE lib_internet_providers (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `desc` VARCHAR(100) NOT NULL
);

CREATE TABLE lib_mobile_data_types (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `desc` VARCHAR(100) NOT NULL
);

CREATE TABLE lib_mobile_data_providers (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `desc` VARCHAR(100) NOT NULL
);

CREATE TABLE users (
  id CHAR(36) PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  middle_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  suffix_name VARCHAR(30) NULL,
  mobile_number VARCHAR(20) NOT NULL,
  employee_number VARCHAR(50) NOT NULL UNIQUE,
  department_id BIGINT UNSIGNED NOT NULL,
  facility_id CHAR(36) NULL,
  facility_training_id CHAR(36) NULL,
  status TINYINT(1) NOT NULL DEFAULT 1,
  privacy_accepted TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_users_dept FOREIGN KEY (department_id) REFERENCES lib_user_departments(id)
);

CREATE TABLE password_reset_tokens (
  email VARCHAR(255) PRIMARY KEY,
  token VARCHAR(10) NOT NULL COMMENT '6-digit verification code',
  created_at TIMESTAMP NULL
);

CREATE TABLE facilities (
  id CHAR(36) PRIMARY KEY,
  code VARCHAR(100) NOT NULL UNIQUE,
  record_id VARCHAR(100) NULL,
  server_version BIGINT UNSIGNED NOT NULL,
  region_code VARCHAR(10) NOT NULL,
  province_code VARCHAR(10) NULL,
  municipality_code VARCHAR(10) NULL,
  barangay_code VARCHAR(10) NULL,
  address VARCHAR(255) NULL,
  facility_email VARCHAR(255) NULL,
  gida TINYINT(1) NOT NULL DEFAULT 0,
  barangay_count VARCHAR(50) NULL,
  population_count VARCHAR(50) NULL,
  income_class VARCHAR(50) NULL,
  facility_classification BIGINT UNSIGNED NULL,
  hpp_id CHAR(36) NULL COMMENT 'Primary HPP user',
  tech_id CHAR(36) NULL COMMENT 'Primary Tech user',
  special TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_fac_region FOREIGN KEY (region_code) REFERENCES lib_regions(psgc_10_digit_code),
  CONSTRAINT fk_fac_prov FOREIGN KEY (province_code) REFERENCES lib_provinces(psgc_10_digit_code),
  CONSTRAINT fk_fac_muni FOREIGN KEY (municipality_code) REFERENCES lib_municipalities(psgc_10_digit_code),
  CONSTRAINT fk_fac_brgy FOREIGN KEY (barangay_code) REFERENCES lib_barangays(psgc_10_digit_code),
  CONSTRAINT fk_fac_class FOREIGN KEY (facility_classification) REFERENCES lib_facility_classifications(id),
  CONSTRAINT fk_fac_hpp FOREIGN KEY (hpp_id) REFERENCES users(id),
  CONSTRAINT fk_fac_tech FOREIGN KEY (tech_id) REFERENCES users(id)
);

-- Supports hpp_ids[] and tech_ids[] multi-assignments
CREATE TABLE facility_user_assignments (
  facility_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  assignment_role ENUM('hpp', 'tech') NOT NULL,
  PRIMARY KEY (facility_id, user_id, assignment_role),
  CONSTRAINT fk_fua_fac FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE,
  CONSTRAINT fk_fua_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE facility_statuses (
  id CHAR(36) PRIMARY KEY,
  facility_id CHAR(36) NOT NULL,
  status_id BIGINT UNSIGNED NOT NULL,
  `date` DATETIME NOT NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_fs_fac FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE,
  CONSTRAINT fk_fs_status FOREIGN KEY (status_id) REFERENCES lib_statuses(id)
);

CREATE TABLE municipality_mayors (
  id CHAR(36) PRIMARY KEY,
  municipality_code VARCHAR(10) NOT NULL,
  facility_id CHAR(36) NULL,
  mayor_name VARCHAR(255) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_mayor_muni FOREIGN KEY (municipality_code) REFERENCES lib_municipalities(psgc_10_digit_code),
  CONSTRAINT fk_mayor_fac FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE SET NULL
);

CREATE TABLE municipality_health_officers (
  id CHAR(36) PRIMARY KEY,
  municipality_code VARCHAR(10) NOT NULL,
  facility_id CHAR(36) NULL,
  health_officer_name VARCHAR(255) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_mho_muni FOREIGN KEY (municipality_code) REFERENCES lib_municipalities(psgc_10_digit_code),
  CONSTRAINT fk_mho_fac FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE SET NULL
);

CREATE TABLE facility_staff (
  id CHAR(36) PRIMARY KEY,
  facility_id CHAR(36) NOT NULL,
  status_id BIGINT UNSIGNED NULL,
  first_name VARCHAR(100) NOT NULL,
  middle_name VARCHAR(100) NULL,
  last_name VARCHAR(100) NOT NULL,
  suffix_name VARCHAR(30) NULL,
  email VARCHAR(255) NULL,
  contact_number VARCHAR(30) NULL,
  designation BIGINT UNSIGNED NULL,
  point_person TINYINT(1) NOT NULL DEFAULT 0,
  status BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_staff_fac FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE,
  CONSTRAINT fk_staff_desig FOREIGN KEY (designation) REFERENCES lib_staff_designations(id),
  CONSTRAINT fk_staff_status FOREIGN KEY (status_id) REFERENCES lib_statuses(id)
);

CREATE TABLE facility_staff_admin_roles (
  staff_id CHAR(36) NOT NULL,
  admin_role_id BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (staff_id, admin_role_id),
  CONSTRAINT fk_fsar_staff FOREIGN KEY (staff_id) REFERENCES facility_staff(id) ON DELETE CASCADE,
  CONSTRAINT fk_fsar_role FOREIGN KEY (admin_role_id) REFERENCES lib_admin_roles(id)
);

CREATE TABLE philhealth_credentials (
  id CHAR(36) PRIMARY KEY,
  facility_id CHAR(36) NOT NULL,
  `year` VARCHAR(10) NULL,
  category_id BIGINT UNSIGNED NULL,
  doh_status BIGINT UNSIGNED NULL COMMENT 'e.g. 2=Active, 8=Plans To',
  doh_date DATE NULL,
  doh_date_end DATE NULL,
  accreditation_status VARCHAR(50) NULL,
  accreditation_date DATE NULL,
  accreditation_date_end DATE NULL,
  cipher_keys VARCHAR(255) NULL,
  cipher_keys_status VARCHAR(50) NULL,
  cipher_keys_date DATE NULL,
  filing_claims_status VARCHAR(50) NULL,
  accreditation_code VARCHAR(100) NULL,
  pmcc_no VARCHAR(100) NULL,
  remarks TEXT NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_phic_fac FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE,
  CONSTRAINT fk_phic_cat FOREIGN KEY (category_id) REFERENCES lib_philhealth_programs(id),
  CONSTRAINT fk_phic_doh FOREIGN KEY (doh_status) REFERENCES lib_statuses(id)
);

CREATE TABLE moas (
  id CHAR(36) PRIMARY KEY,
  facility_id CHAR(36) NOT NULL,
  moa_status TINYINT(1) NOT NULL DEFAULT 0,
  backup TINYINT(1) NOT NULL DEFAULT 0,
  invalid_moa TINYINT(1) NOT NULL DEFAULT 0,
  no_file TINYINT(1) NOT NULL DEFAULT 0,
  mayor_signatory VARCHAR(255) NULL,
  health_officer_signatory VARCHAR(255) NULL,
  start_date DATE NULL,
  notarial_date DATE NULL,
  expiry_date DATE NULL,
  request_date DATE NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_moa_fac FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE
);

CREATE TABLE moa_movements (
  id CHAR(36) PRIMARY KEY,
  moa_id CHAR(36) NOT NULL,
  movement_status BIGINT UNSIGNED NOT NULL,
  sent_date DATE NULL,
  received_date DATE NULL,
  sent_by CHAR(36) NULL,
  sent_by_others VARCHAR(255) NULL,
  received_by CHAR(36) NULL,
  received_by_others VARCHAR(255) NULL,
  sent_by_staff CHAR(36) NULL,
  received_by_staff CHAR(36) NULL,
  tracking_number VARCHAR(100) NULL,
  final_transaction TINYINT(1) NOT NULL DEFAULT 0,
  remarks TEXT NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_moamov_moa FOREIGN KEY (moa_id) REFERENCES moas(id) ON DELETE CASCADE,
  CONSTRAINT fk_moamov_status FOREIGN KEY (movement_status) REFERENCES lib_movement_statuses(id)
);

CREATE TABLE moa_gallery (
  id CHAR(36) PRIMARY KEY,
  moa_id CHAR(36) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  file_name VARCHAR(255) NULL,
  created_at TIMESTAMP NULL,
  CONSTRAINT fk_moagal_moa FOREIGN KEY (moa_id) REFERENCES moas(id) ON DELETE CASCADE
);

CREATE TABLE finances (
  id CHAR(36) PRIMARY KEY,
  facility_id CHAR(36) NOT NULL,
  moa_id CHAR(36) NULL,
  start_date DATE NULL,
  end_date DATE NULL,
  remarks TEXT NULL,
  status VARCHAR(50) NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_fin_fac FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE,
  CONSTRAINT fk_fin_moa FOREIGN KEY (moa_id) REFERENCES moas(id) ON DELETE SET NULL
);

CREATE TABLE finance_billings (
  id CHAR(36) PRIMARY KEY,
  finance_id CHAR(36) NOT NULL,
  category_id BIGINT UNSIGNED NOT NULL,
  accreditation_id CHAR(36) NULL,
  amount BIGINT UNSIGNED NOT NULL COMMENT 'Stored in centavos',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_fb_fin FOREIGN KEY (finance_id) REFERENCES finances(id) ON DELETE CASCADE,
  CONSTRAINT fk_fb_cat FOREIGN KEY (category_id) REFERENCES lib_finance_categories(id),
  CONSTRAINT fk_fb_accred FOREIGN KEY (accreditation_id) REFERENCES philhealth_credentials(id) ON DELETE SET NULL
);

CREATE TABLE finance_payments (
  id CHAR(36) PRIMARY KEY,
  finance_id CHAR(36) NOT NULL,
  finance_billing_id CHAR(36) NOT NULL,
  paid_amount BIGINT UNSIGNED NOT NULL COMMENT 'Stored in centavos',
  tax_amount BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Stored in centavos',
  `date` DATE NOT NULL,
  remarks TEXT NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_fp_fin FOREIGN KEY (finance_id) REFERENCES finances(id) ON DELETE CASCADE,
  CONSTRAINT fk_fp_bill FOREIGN KEY (finance_billing_id) REFERENCES finance_billings(id) ON DELETE CASCADE
);

CREATE TABLE facility_trainings (
  id CHAR(36) PRIMARY KEY,
  facility_id CHAR(36) NOT NULL,
  system_id BIGINT UNSIGNED NOT NULL,
  start_date DATE NULL,
  end_date DATE NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_ft_fac FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE,
  CONSTRAINT fk_ft_sys FOREIGN KEY (system_id) REFERENCES lib_systems(id)
);

CREATE TABLE facility_training_modules (
  id CHAR(36) PRIMARY KEY,
  facility_training_id CHAR(36) NOT NULL,
  module_id BIGINT UNSIGNED NOT NULL,
  module_date DATE NULL,
  status TINYINT(1) NOT NULL DEFAULT 0,
  hpp_id CHAR(36) NULL,
  tech_id CHAR(36) NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_ftm_ft FOREIGN KEY (facility_training_id) REFERENCES facility_trainings(id) ON DELETE CASCADE,
  CONSTRAINT fk_ftm_mod FOREIGN KEY (module_id) REFERENCES lib_training_modules(id),
  CONSTRAINT fk_ftm_hpp FOREIGN KEY (hpp_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_ftm_tech FOREIGN KEY (tech_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE facility_technicals (
  id CHAR(36) PRIMARY KEY,
  facility_id CHAR(36) NOT NULL,
  system_id BIGINT UNSIGNED NOT NULL,
  `year` VARCHAR(10) NULL,
  purchased_date DATE NULL,
  server_password VARCHAR(255) NULL,
  sql_password VARCHAR(255) NULL,
  remarks TEXT NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_tech_fac FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE,
  CONSTRAINT fk_tech_sys FOREIGN KEY (system_id) REFERENCES lib_systems(id)
);

CREATE TABLE technical_internets (
  id CHAR(36) PRIMARY KEY,
  technical_id CHAR(36) NOT NULL,
  internet_id BIGINT UNSIGNED NULL,
  internet_others VARCHAR(150) NULL,
  provider_id BIGINT UNSIGNED NULL,
  provider_others VARCHAR(150) NULL,
  network_name VARCHAR(150) NULL,
  network_password VARCHAR(255) NULL,
  upload_speed DECIMAL(10,2) NULL,
  download_speed DECIMAL(10,2) NULL,
  ping DECIMAL(10,2) NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_ti_tech FOREIGN KEY (technical_id) REFERENCES facility_technicals(id) ON DELETE CASCADE,
  CONSTRAINT fk_ti_type FOREIGN KEY (internet_id) REFERENCES lib_internet_types(id),
  CONSTRAINT fk_ti_prov FOREIGN KEY (provider_id) REFERENCES lib_internet_providers(id)
);

CREATE TABLE technical_mobile_data (
  id CHAR(36) PRIMARY KEY,
  technical_id CHAR(36) NOT NULL,
  data_id BIGINT UNSIGNED NULL,
  data_others VARCHAR(150) NULL,
  provider_id BIGINT UNSIGNED NULL,
  provider_others VARCHAR(150) NULL,
  upload_speed DECIMAL(10,2) NULL,
  download_speed DECIMAL(10,2) NULL,
  ping DECIMAL(10,2) NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_tmd_tech FOREIGN KEY (technical_id) REFERENCES facility_technicals(id) ON DELETE CASCADE,
  CONSTRAINT fk_tmd_type FOREIGN KEY (data_id) REFERENCES lib_mobile_data_types(id),
  CONSTRAINT fk_tmd_prov FOREIGN KEY (provider_id) REFERENCES lib_mobile_data_providers(id)
);

CREATE TABLE technical_equipments (
  id CHAR(36) PRIMARY KEY,
  facility_id CHAR(36) NOT NULL,
  device_type BIGINT UNSIGNED NOT NULL,
  device_brand BIGINT UNSIGNED NULL,
  brand_others VARCHAR(150) NULL,
  device_specs TEXT NULL,
  quantity INT UNSIGNED NOT NULL DEFAULT 1,
  date_acquired DATE NULL,
  date_divested DATE NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_te_fac FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE,
  CONSTRAINT fk_te_type FOREIGN KEY (device_type) REFERENCES lib_device_types(id),
  CONSTRAINT fk_te_brand FOREIGN KEY (device_brand) REFERENCES lib_device_brands(id)
);

CREATE TABLE facility_logs (
  id CHAR(36) PRIMARY KEY,
  facility_id CHAR(36) NOT NULL,
  department_id BIGINT UNSIGNED NOT NULL,
  status_id BIGINT UNSIGNED NOT NULL COMMENT '1=Pending, 4=Cancelled, 6=Ongoing, 7=Done',
  category_id BIGINT UNSIGNED NULL,
  sub_category_id BIGINT UNSIGNED NULL,
  start_date DATE NULL,
  end_date DATE NULL,
  title VARCHAR(255) NOT NULL,
  details TEXT NULL,
  action_feedback TEXT NULL,
  action_partner VARCHAR(255) NULL,
  close_by_user_id CHAR(36) NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_logs_fac FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE,
  CONSTRAINT fk_logs_dept FOREIGN KEY (department_id) REFERENCES lib_user_departments(id),
  CONSTRAINT fk_logs_status FOREIGN KEY (status_id) REFERENCES lib_statuses(id),
  CONSTRAINT fk_logs_cat FOREIGN KEY (category_id) REFERENCES lib_log_categories(id),
  CONSTRAINT fk_logs_subcat FOREIGN KEY (sub_category_id) REFERENCES lib_log_subcategories(id),
  CONSTRAINT fk_logs_closer FOREIGN KEY (close_by_user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE facility_log_comments (
  id CHAR(36) PRIMARY KEY,
  logs_id CHAR(36) NOT NULL,
  user_id CHAR(36) NULL,
  comment TEXT NOT NULL,
  created_at TIMESTAMP NULL,
  CONSTRAINT fk_flc_log FOREIGN KEY (logs_id) REFERENCES facility_logs(id) ON DELETE CASCADE,
  CONSTRAINT fk_flc_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE wahtermelon_tickets (
  id CHAR(36) PRIMARY KEY,
  facility_id CHAR(36) NULL,
  status_id BIGINT UNSIGNED NOT NULL COMMENT '4=Cancelled, 7=Done, 9=Ongoing-Tech, 10=Ongoing-HPP, 11=Ongoing-Dev',
  priority_level VARCHAR(50) NULL,
  reviewed_by CHAR(36) NULL,
  hpp_id CHAR(36) NULL,
  tech_id CHAR(36) NULL,
  title VARCHAR(255) NULL,
  details TEXT NULL,
  initial_comment TEXT NULL,
  action_feedback TEXT NULL,
  ticket_resolve JSON NULL,
  sla_points DECIMAL(8,2) NULL,
  sla_max_points DECIMAL(8,2) NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_wt_fac FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE SET NULL,
  CONSTRAINT fk_wt_status FOREIGN KEY (status_id) REFERENCES lib_statuses(id),
  CONSTRAINT fk_wt_rev FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_wt_hpp FOREIGN KEY (hpp_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_wt_tech FOREIGN KEY (tech_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE wahtermelon_ticket_notes (
  id CHAR(36) PRIMARY KEY,
  ticket_id CHAR(36) NOT NULL,
  user_id CHAR(36) NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP NULL,
  CONSTRAINT fk_wtn_ticket FOREIGN KEY (ticket_id) REFERENCES wahtermelon_tickets(id) ON DELETE CASCADE,
  CONSTRAINT fk_wtn_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE wahtermelon_ticket_images (
  id CHAR(36) PRIMARY KEY,
  ticket_id CHAR(36) NOT NULL,
  field VARCHAR(100) NULL,
  file_path VARCHAR(500) NOT NULL,
  mime_type VARCHAR(100) NULL,
  created_at TIMESTAMP NULL,
  CONSTRAINT fk_wti_ticket FOREIGN KEY (ticket_id) REFERENCES wahtermelon_tickets(id) ON DELETE CASCADE
);

CREATE TABLE facility_self_updates (
  id CHAR(36) PRIMARY KEY,
  facility_id CHAR(36) NOT NULL,
  path VARCHAR(500) NOT NULL COMMENT 'JSON payload file path fetched via GET self-updater/file/{filename}',
  status TINYINT(1) NULL COMMENT 'NULL=pending, 1=accepted, 0=rejected',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_fsu_fac FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE
);

CREATE TABLE facility_reports (
  id CHAR(36) PRIMARY KEY,
  facility_id CHAR(36) NOT NULL,
  format_electronic_excel TINYINT(1) NOT NULL DEFAULT 0,
  format_google_sheet TINYINT(1) NOT NULL DEFAULT 0,
  format_paper_printed TINYINT(1) NOT NULL DEFAULT 0,
  format_pdf TINYINT(1) NOT NULL DEFAULT 0,
  format_others VARCHAR(255) NULL,
  frequency_daily TINYINT(1) NOT NULL DEFAULT 0,
  frequency_weekly TINYINT(1) NOT NULL DEFAULT 0,
  frequency_monthly TINYINT(1) NOT NULL DEFAULT 0,
  frequency_quarterly TINYINT(1) NOT NULL DEFAULT 0,
  frequency_yearly TINYINT(1) NOT NULL DEFAULT 0,
  frequency_as_need_arises TINYINT(1) NOT NULL DEFAULT 0,
  purpose_doh_compliance TINYINT(1) NOT NULL DEFAULT 0,
  purpose_philhealth_compliance TINYINT(1) NOT NULL DEFAULT 0,
  purpose_pho_compliance TINYINT(1) NOT NULL DEFAULT 0,
  purpose_local_health_board TINYINT(1) NOT NULL DEFAULT 0,
  purpose_planning TINYINT(1) NOT NULL DEFAULT 0,
  purpose_academic_research TINYINT(1) NOT NULL DEFAULT 0,
  purpose_others VARCHAR(255) NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  CONSTRAINT fk_fr_fac FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE
);
