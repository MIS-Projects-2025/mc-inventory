# 🏭 Machine Inventory System — Comprehensive Technical Documentation

> **Version:** 1.0  
> **Framework:** Laravel 12 + React 18 (Inertia.js SPA)  
> **Database:** MySQL/MariaDB (Multi-Connection Architecture)  
> **Time Zone:** Asia/Manila  
> **App URL Prefix:** Configurable via `APP_NAME` env variable  

---

## 📑 Table of Contents

1. [System Overview](#1-system-overview)
2. [System Architecture](#2-system-architecture)
3. [Technology Stack](#3-technology-stack)
4. [Database Architecture](#4-database-architecture)
5. [Authentication & Authorization](#5-authentication--authorization)
6. [Route Structure](#6-route-structure)
7. [Business Modules](#7-business-modules)
8. [Frontend Architecture](#8-frontend-architecture)
9. [Data Flow & Services](#9-data-flow--services)
10. [Middleware Pipeline](#10-middleware-pipeline)
11. [Security Implementation](#11-security-implementation)
12. [Installation & Setup](#12-installation--setup)
13. [Directory Map](#13-directory-map)

---

## 1. System Overview

The **Machine Inventory System** is an enterprise-level asset management platform designed for TSPI (Telford Svc. Inc. Philippines) to track, monitor, and manage semiconductor manufacturing equipment. The system provides comprehensive inventory control across multiple production lines (PL1, PL3, PL4, PL6) with specialized modules for:

- **TNR (Taping & Reel) Machine Inventory** — High-precision taping/reel machines
- **Non-TNR Machine Inventory** — Auxiliary manufacturing equipment
- **Hard Down Reporting** — Machine breakdown tracking with resolution history
- **Write-Off Management** — Asset disposal lifecycle
- **DTHM Inventory** — Digital Thermometer/Hygrometer/Multimeter calibration tracking
- **Ionizer List** — ESD (Electrostatic Discharge) ionizer equipment tracking
- **Dashboard Analytics** — Real-time machine statistics with Chart.js visualizations

Built as a **Single Page Application (SPA)** using Inertia.js, it combines Laravel's backend power with React's frontend reactivity, connected via a custom token-based authentication system that integrates with the company's existing HR employee masterlist database.

---

## 2. System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENT BROWSER                        │
│  React 18 SPA (Inertia.js v2)                           │
│  Tailwind CSS 3 + DaisyUI 5                             │
│  Chart.js (react-chartjs-2)                             │
│  Ant Design, MUI v7, Lucide React Icons                 │
└────────────────────┬────────────────────────────────────┘
                     │ HTTP + Inertia Protocol
                     ▼
┌─────────────────────────────────────────────────────────┐
│              LARAVEL 12 BACKEND (API + SSR)              │
│                                                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────────┐   │
│  │  Routes  │  │Middleware│  │  Controllers          │   │
│  │  web.php │  │ Pipeline │  │  (Business Logic)     │   │
│  └──────────┘  └──────────┘  └──────────────────────┘   │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │            Services Layer                         │   │
│  │  ┌────────────────┐  ┌────────────────────────┐  │   │
│  │  │ DataTableService│  │  Custom Auth Services  │  │   │
│  │  └────────────────┘  └────────────────────────┘  │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │          Database Connections Layer               │   │
│  │  mysql  │  eeportal  │  server25  │  masterlist  │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### Key Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| **Inertia SPA** | No full-page reloads; React handles routing via Inertia while Laravel maintains server-side rendering |
| **Multi-DB Connections** | System integrates with 4+ legacy databases without data migration |
| **Token-Based Auth** | Custom `auth_sessions` table decouples auth from Laravel's default session; integrates with HR masterlist |
| **DataTableService** | Centralized pagination, search, sorting, and CSV export reduces controller boilerplate |
| **Role-Based Access** | `emp_role` from `admin` table controls UI visibility at both backend (middleware) and frontend (conditional rendering) |

---

## 3. Technology Stack

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| PHP | ^8.2 | Runtime |
| Laravel | 12 | Full-stack framework |
| Laravel Sanctum | ^4 | API token authentication |
| Inertia Laravel | v2 | Server-side SPA bridge |
| Ziggy | ^2 | Laravel route helper for JS |

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React | ^18.3 | UI library |
| @inertiajs/react | v2 | Inertia client for React |
| MUI (Material UI) | ^7 | AdminLTE-style components |
| Ant Design | ^6.0 | Table UI components |
| Tailwind CSS | ^3.4 | Utility-first CSS |
| DaisyUI | ^5 | Component library for Tailwind |
| Chart.js | ^4 | Charting library |
| react-chartjs-2 | ^5 | React wrapper for Chart.js |
| Zustand | ^5 | State management |
| Framer Motion | ^12 | Animations |
| React Hot Toast | ^2 | Toast notifications |
| Lucide React | ^0.479 | Icon library |
| Headless UI | ^2 | Accessible UI primitives |

### Build Tools
| Tool | Version |
|------|---------|
| Vite | ^6 |
| @vitejs/plugin-react | ^4 |
| Laravel Vite Plugin | Inertia helpers |

---

## 4. Database Architecture

The system connects to **5 distinct MySQL/MariaDB databases**, each serving a specific purpose:

### Connection Matrix

| Connection Name | Default DB | Purpose |
|-----------------|------------|---------|
| `mysql` | Application DB | Admin table, auth_sessions |
| `server25` | TNR Machine DB | machine_list, machine_non_tnr_list |
| `eeportal` | EE Portal DB | harddown_tbl, write_off_tbl, dthm_inventory_tbl, machine_list (ionizers) |
| `masterlist` | HR Masterlist DB | employee_masterlist (authentication source) |
| `authify` | Auth Session DB | auth_sessions (redundant/fallback) |

### Key Tables and Their Locations

#### `mysql` (Application Database)
```sql
-- Admin/users management
admin (
    admin_id      INT PK AUTO_INCREMENT,
    emp_id        INT NOT NULL UNIQUE,
    emp_name      VARCHAR(255),
    emp_role      VARCHAR(255),   -- 'superadmin', 'admin', 'engineer', 'pmtech', 'seniortech'
    emp_jobtitle  VARCHAR(255),
    created_date  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_updated  TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_updated_by VARCHAR(255),
    deleted_at    TIMESTAMP NULL
)

-- Session management
auth_sessions (
    id              INT PK AUTO_INCREMENT,
    token           VARCHAR(45) UNIQUE NOT NULL,
    emp_id          VARCHAR(45) NOT NULL,
    emp_name        VARCHAR(255),
    emp_firstname   VARCHAR(255),
    emp_jobtitle    VARCHAR(255),
    emp_dept        VARCHAR(255),
    emp_prodline    VARCHAR(255),
    emp_station     VARCHAR(255),
    emp_position    VARCHAR(255),
    login_ip        VARCHAR(45),
    login_hostname  VARCHAR(255),
    user_agent      TEXT,
    system          VARCHAR(255),
    generated_at    DATETIME NOT NULL
)
```

#### `server25` (Machine Inventory Database)
```sql
-- Primary machine inventory
machine_list (
    id                      INT PK AUTO_INCREMENT,
    machine_num             VARCHAR(255),    -- Unique machine number
    machine_feed_type       VARCHAR(255),    -- Gravity, Turret, Tray
    machine_manufacturer    VARCHAR(255),    -- OEM manufacturer
    machine_platform        VARCHAR(255),    -- Platform type
    pmnt_no                 VARCHAR(255),    -- PM/Calibration number
    cn_no                   VARCHAR(255),    -- Control number
    model                   VARCHAR(255),    -- Equipment model
    serial                  VARCHAR(255),    -- Serial number
    location                VARCHAR(255),    -- PL1, PL3, PL4, PL6
    factory                 VARCHAR(255),    -- Factory location
    status                  VARCHAR(255),    -- Active, In-Active, For Qualification, Write-Off
    ownership               VARCHAR(255),    -- TSPI-Owned, Consigned
    oem                     VARCHAR(255),
    dimension               VARCHAR(255),
    input_voltage           VARCHAR(255),
    phase                   VARCHAR(255),
    hz                      VARCHAR(255),
    amp                     VARCHAR(255),
    age                     INT,             -- Age in years
    manufactured_date       VARCHAR(255),
    created_by              VARCHAR(255),
    updated_by              VARCHAR(255),
    created_at              TIMESTAMP,
    updated_at              TIMESTAMP
)

-- Non-TNR machine inventory
machine_non_tnr_list (
    id              INT PK AUTO_INCREMENT,
    machine_num     VARCHAR(255),
    machine_name    VARCHAR(255),
    location        VARCHAR(255),
    serial          VARCHAR(255),
    pmnt_no         VARCHAR(255),
    frequency       VARCHAR(255),
    model           VARCHAR(255),
    cn_no           VARCHAR(255),
    manufacturer    VARCHAR(255),
    remarks         VARCHAR(255),
    created_by      VARCHAR(255),
    updated_by      VARCHAR(255),
    created_at      TIMESTAMP,
    updated_at      TIMESTAMP
)
```

#### `eeportal` (Equipment Engineering Portal Database)
```sql
-- Hard Down (breakdown) tracking
harddown_tbl (
    id              INT PK AUTO_INCREMENT,
    machine_num     VARCHAR(255),
    platform        VARCHAR(255),
    model           VARCHAR(255),
    location        VARCHAR(255),
    pmnt_no         VARCHAR(255),
    package         VARCHAR(255),
    process         VARCHAR(255),
    status          VARCHAR(255),    -- Breakdown status
    machine_problem TEXT,
    created_by      VARCHAR(255),
    updated_by      VARCHAR(255),
    created_at      TIMESTAMP,
    updated_at      TIMESTAMP
)

-- Hard Down resolution history
harddown_history (
    id                  INT PK AUTO_INCREMENT,
    harddown_id         INT,
    machine_num         VARCHAR(255),
    machine_platform    VARCHAR(255),
    pmnt_no             VARCHAR(255),
    machine_problem     TEXT,
    identified_error    TEXT,
    solution_remarks    TEXT,
    status              VARCHAR(255),
    attachment          VARCHAR(255),    -- File path to uploaded image
    handled_by          VARCHAR(255),
    date_created        TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)

-- Write-Off management
write_off_tbl (
    id                  INT PK AUTO_INCREMENT,
    qty                 INT,
    serial_no           VARCHAR(255),
    description         VARCHAR(255),    -- Machine_num reference
    date_manufactured   VARCHAR(255),
    remarks             TEXT,
    created_by          VARCHAR(255),
    updated_by          VARCHAR(255),
    created_at          TIMESTAMP,
    updated_at          TIMESTAMP
)

-- DTHM (Digital Thermometer/Hygrometer/Multimeter) inventory
dthm_inventory_tbl (
    id                      INT PK AUTO_INCREMENT,
    date_enrolled           VARCHAR(255),
    eqpmnt_description      VARCHAR(255),
    eqpmnt_type             VARCHAR(255),
    eqpmnt_manufacturer     VARCHAR(255),
    eqpmnt_model            VARCHAR(255),
    eqpmnt_control_no       VARCHAR(255),
    eqpmnt_cal_date         VARCHAR(255),    -- Last calibration date
    eqpmnt_cal_due          VARCHAR(255),    -- Calibration due date
    eqpmnt_serial_no        VARCHAR(255),
    cal_interval            VARCHAR(255),
    location                VARCHAR(255),
    ip_address              VARCHAR(255),
    status                  VARCHAR(255),
    remarks                 TEXT,
    -- Calibration standards data
    cal_specs_no            VARCHAR(255),
    instrument              VARCHAR(255),
    instrument_description  VARCHAR(255),
    instrument_model        VARCHAR(255),
    instrument_serial_no    VARCHAR(255),
    instrument_control_no   VARCHAR(255),
    accuracy                VARCHAR(255),
    instrument_cal_date     VARCHAR(255),
    instrument__cal_due     VARCHAR(255),
    tracebility             VARCHAR(255),
    calibrated_by           VARCHAR(255),
    reviewed_by             VARCHAR(255),
    report_no               VARCHAR(255),
    created_by              VARCHAR(255),
    updated_by              VARCHAR(255),
    created_at              TIMESTAMP,
    updated_at              TIMESTAMP
)

-- Ionizer/Air Ionizer inventory (in same machine_list table with machine_type filter)
machine_list (
    -- same columns as server25.machine_list plus:
    machine_type            VARCHAR(255),    -- 'IONIZER' or 'Air Ionizer'
    pm_personnel            VARCHAR(255),    -- Assigned PM technician
    platform                VARCHAR(255),
    category                VARCHAR(255),
    level                   VARCHAR(255),
    operating_supply        VARCHAR(255),
    power_consumption       VARCHAR(255),
    weight                  VARCHAR(255),
    spph                    VARCHAR(255),    -- Strokes per hour
    cap_shift               VARCHAR(255),    -- Capacity per shift
    cap_delay               VARCHAR(255),    -- Capacity per delay
    cap_mo                  VARCHAR(255),    -- Capacity per month
    condition               VARCHAR(255),
    acquired_from           VARCHAR(255),
    acquisition_type        VARCHAR(255),
    acquired_date           VARCHAR(255),
    unit_price              VARCHAR(255),
    acquired_amount         VARCHAR(255),
    useful_life             VARCHAR(255),
    monthly_depreciation    VARCHAR(255),
    last_date_depreciation  VARCHAR(255),
    netbook_value           VARCHAR(255),
    purpose_acquisition     VARCHAR(255),
    specify_machine_replaced VARCHAR(255),
    date_transfer           VARCHAR(255),
    consigned               VARCHAR(255),
    -- Extra fields:
    company_rec_id          VARCHAR(255),
    customer_rec_id         VARCHAR(255),
    orig_loc                VARCHAR(255),
    site_loc                VARCHAR(255)
)
```

#### `masterlist` (HR Employee Database)
```sql
employee_masterlist (
    EMPLOYID      VARCHAR(45) PK,    -- Employee ID (login username)
    EMPNAME       VARCHAR(255),      -- Full name
    FIRSTNAME     VARCHAR(255),
    PASSWRD       VARCHAR(255),      -- Plain-text password (legacy)
    JOB_TITLE     VARCHAR(255),
    DEPARTMENT    VARCHAR(255),
    PRODLINE      VARCHAR(255),
    STATION       VARCHAR(255),
    EMPPOSITION   INT,               -- Position level
    ACCSTATUS     TINYINT(1)         -- 1 = Active
)
```

### Entity Relationship Summary

```
employee_masterlist ──1:1──> admin (via emp_id/EMPLOYID)
employee_masterlist ──1:N──> auth_sessions (via emp_id)
auth_sessions ──1:1──> machine_list/other tables (via created_by/emp_name)

machine_list (server25) ──1:N──> harddown_tbl (via machine_num)
machine_list (server25) ──1:N──> write_off_tbl (via machine_num >= description)
harddown_tbl ──1:N──> harddown_history (via harddown_id)
```

---

## 5. Authentication & Authorization

### 5.1 Authentication Flow

```
User → Login Form (/login)
         │
         ▼
    POST /{app_name}/login
         │
         ├── Check shortcut passwords ['061424', '0']
         │    └── Query employee_masterlist by EMPLOYID only
         │
         ├── Normal flow: Validate EMPLOYID + PASSWRD
         │    └── Query employee_masterlist WHERE ACCSTATUS=1
         │
         ▼
    Create auth_sessions record
         │
         ├── Generate random 40-char token (Str::random(40))
         ├── Store IP, User-Agent, Hostname
         ├── Set system = 'Machine Inventory System'
         │
         ▼
    Save token in Laravel session → redirect to Dashboard
```

### 5.2 Session Validation (AuthMiddleware)

```
Every Request → AuthMiddleware.handle()
         │
         ├── Check session('auth_token') exists
         │    └── If NOT → redirect to login
         │
         ├── Lookup token in auth_sessions table
         │    └── If NOT found → clear session → redirect to login
         │
         ├── Query admin table for emp_role
         │    └── Merge role into session['emp_data']
         │
         ├── Role-Based Access Check:
         │    └── Allowed: superadmin, admin, engineer, pmtech, seniortech
         │    └── pmtech requires emp_id === '1742' for full access
         │    └── If not allowed → redirect to /unauthorized
         │
         ▼
    Proceed to controller
```

### 5.3 Role Hierarchy

| Role | Access Level | Can Manage Admins | Can View All Modules |
|------|-------------|-------------------|---------------------|
| `superadmin` | Full system access | ✅ | ✅ |
| `admin` | Full system access | ✅ | ✅ |
| `engineer` | Read/Write machines | ❌ | ✅ |
| `pmtech` | Limited (preventive maintenance) | ❌ | Conditional (emp_id 1742) |
| `seniortech` | Limited | ❌ | Conditional |

### 5.4 Admin Management

Admin users are managed via the `admin` table. The `AdminMiddleware` checks `emp_data.emp_role` against `['superadmin', 'admin', 'pmtech', 'seniortech']`. The AdminController provides:
- **List** — Paginated list of admins (filtered to `admin` and `engineer` roles)
- **Add** — Search employee_masterlist for Equipment Engineering dept, non-admin employees, assign role
- **Remove** — Delete from admin table
- **Change Role** — Update emp_role, real-time session update for self

### 5.5 Logout Flow

```
User clicks Logout
         │
         ▼
    POST|DELETE /{app_name}/logout
         │
         ├── Delete auth_sessions record by token
         ├── Cleanup old sessions (>30 min) by emp_id
         ├── Cleanup old sessions (>30 min) where dept ≠ 'Equipment Engineering'
         ├── Invalidate Laravel session
         └── Regenerate CSRF token → redirect to login
```

---

## 6. Route Structure

All routes are prefixed with `APP_NAME` env variable. The main `web.php` requires modular route files:

### Route Module Map

```
web.php
├── auth.php          → Login, Logout, Session Management
├── general.php       → Dashboard, Profile, Admin Management
├── tnr_machine.php   → TNR Machine CRUD
├── non_tnr_machine.php → Non-TNR Machine CRUD
├── harddown.php      → Hard Down CRUD + History
├── writeoff.php      → Write-Off CRUD
├── dthm.php          → DTHM Inventory CRUD
├── ionizer.php       → Ionizer List CRUD
```

### Complete Route Table

| Method | URI | Name | Middleware | Controller@Method |
|--------|-----|------|------------|-------------------|
| POST | `/{app}/setSession` | `setSession` | — | `AuthenticationController@setSession` |
| GET | `/{app}/login` | `login` | guest | Inertia render |
| POST | `/{app}/login` | `login` | — | `AuthenticatedSessionController@store` |
| DELETE | `/{app}/logout` | `logout` | — | `AuthenticationController@logout` |
| GET | `/{app}/unauthorized` | `unauthorized` | — | Inertia render |
| | | | | |
| **General (AuthMiddleware)** | | | | |
| GET | `/{app}/` | `dashboard` | emp.auth | `DashboardController@index` |
| GET | `/{app}/profile` | `profile.index` | emp.auth | `ProfileController@index` |
| POST | `/{app}/change-password` | `changePassword` | emp.auth | `ProfileController@changePassword` |
| GET | `/{app}/admin` | `admin` | emp.auth+admin | `AdminController@index` |
| GET | `/{app}/new-admin` | `index_addAdmin` | emp.auth+admin | `AdminController@index_addAdmin` |
| POST | `/{app}/add-admin` | `addAdmin` | emp.auth+admin | `AdminController@addAdmin` |
| POST | `/{app}/remove-admin` | `removeAdmin` | emp.auth+admin | `AdminController@removeAdmin` |
| PATCH | `/{app}/change-admin-role` | `changeAdminRole` | emp.auth+admin | `AdminController@changeAdminRole` |
| | | | | |
| **TNR Machine** | | | | |
| GET | `/{app}/tnr/machines/index` | `tnr.machine.index` | emp.auth | `TnrMachineController@index` |
| POST | `/{app}/tnr/machines/store` | `tnr.machine.store` | emp.auth | `TnrMachineController@store` |
| PUT | `/{app}/tnr/machines/update/{id}` | `tnr.machine.update` | emp.auth | `TnrMachineController@update` |
| DELETE | `/{app}/tnr/machines/{id}` | `tnr.machine.delete` | emp.auth | `TnrMachineController@destroy` |
| | | | | |
| **Non-TNR Machine** | | | | |
| GET | `/{app}/non_tnr/machines/list/index` | `non.tnr.machine.index` | emp.auth | `NonTnrMachineController@index` |
| POST | `/{app}/non_tnr/machines/store` | `non.tnr.machine.store` | emp.auth | `NonTnrMachineController@store` |
| PUT | `/{app}/non_tnr/machines/update/{id}` | `non.tnr.machine.update` | emp.auth | `NonTnrMachineController@update` |
| DELETE | `/{app}/non_tnr/machines/{id}` | `non.tnr.machine.delete` | emp.auth | `NonTnrMachineController@destroy` |
| | | | | |
| **Hard Down** | | | | |
| GET | `/{app}/harddown/index` | `harddown.index` | emp.auth | `HardDownController@index` |
| POST | `/{app}/mc_inventory/harddown` | `harddown.store` | emp.auth | `HardDownController@store` |
| POST | `/{app}/mc_inventory/harddown/{id}` | `harddown.update` | emp.auth | `HardDownController@update` |
| PUT | `/{app}/mc_inventory/harddown/{id}` | `harddown.delete` | emp.auth | `HardDownController@delete` |
| POST | `/{app}/harddown/handled` | `harddown.handle` | emp.auth | `HardDownController@handle` |
| GET | `/{app}/harddown/{id}/history` | `harddown.history` | emp.auth | `HardDownController@history` |
| | | | | |
| **Write-Off** | | | | |
| GET | `/{app}/writeoff/index` | `writeoff.index` | emp.auth | `WriteOffController@index` |
| POST | `/{app}/writeoff/store` | `writeoff.store` | emp.auth | `WriteOffController@store` |
| PUT | `/{app}/writeoff/update/{id}` | `writeoff.update` | emp.auth | `WriteOffController@update` |
| PUT | `/{app}/writeoff/delete/{id}` | `writeoff.delete` | emp.auth | `WriteOffController@delete` |
| | | | | |
| **DTHM** | | | | |
| GET | `/{app}/dthm/index` | `dthm.index` | emp.auth | `DthmListController@index` |
| POST | `/{app}/dthm/store` | `dthm.store` | emp.auth | `DthmListController@store` |
| POST | `/{app}/dthm/update/{id}` | `dthm.update` | emp.auth | `DthmListController@update` |
| DELETE | `/{app}/dthm/{id}` | `dthm.delete` | emp.auth | `DthmListController@destroy` |
| | | | | |
| **Ionizer** | | | | |
| GET | `/{app}/ionizer/list/index` | `ionizer.list.index` | emp.auth | `IonizerListsController@index` |
| POST | `/{app}/ionizer/store` | `ionizer.store` | emp.auth | `IonizerListsController@store` |
| PUT | `/{app}/air/ionizer/update/{id}` | `ionizer.update` | emp.auth | `IonizerListsController@update` |
| DELETE | `/{app}/ionizer/{id}` | `ionizer.delete` | emp.auth | `IonizerListsController@destroy` |
| | | | | |
| **General Machine** | | | | |
| GET | `/{app}/machines/list/index` | `machine.list.index` | emp.auth | `MachineListsController@index` |
| POST | `/{app}/machines/store` | `machine.store` | emp.auth | `MachineListController@store` |
| POST | `/{app}/machines/update/{id}` | `machine.update` | emp.auth | `MachineListController@update` |
| DELETE | `/{app}/machines/{id}` | `machine.delete` | emp.auth | `MachineListController@destroy` |

---

## 7. Business Modules

### 7.1 Dashboard Module

**Purpose:** Central analytics hub showing real-time machine inventory status with interactive charts.

**Data Aggregation (DashboardController@index):**

| Metric | Source | Filter |
|--------|--------|--------|
| Total Machines | server25.machine_list | location IN (PL1,PL3,PL4,PL6), platform ≠ granite, status ≠ Write-Off |
| Consigned Machines | server25.machine_list | ownership = 'consigned' (case-insensitive) |
| TSPI-Owned Machines | server25.machine_list | ownership = 'TSPI-OWNED' |
| Write-Off Machines | server25.machine_list | status = 'Write-Off' |
| Status Distribution | server25.machine_list | Group by status, count |
| TNR Per Platform | server25.machine_list | Group by machine_platform |
| TNR By Age Range | server25.machine_list | Age groups: 1-5, 6-10, 11-15, 16+ |
| Platform × Age Breakdown | server25.machine_list | Cross-tabulation per platform (Gravity/Turret/Tray) per age range |
| Gravity Model Analysis | server25.machine_list | Per model per age range with totals |
| Turret Model Analysis | server25.machine_list | Per model per age range with totals |
| Tray Model Analysis | server25.machine_list | Per model per age range with totals |

**Charts Rendered:**
- Pie charts: TNR by Platform, TNR by Age, Platform × Age for each of 4 age groups
- Multi-pie with table: Gravity/Turret/Tray breakdown
- Model analysis tables: Gravity, Turret, Tray with per-age pie charts

**Status Modal:** Clicking a status card triggers an AJAX call to `/machines-by-status?status=X` which returns all machines with that status in a searchable modal table.

**Auto Write-Off Sync:** On dashboard load, the system checks `server25.machine_list` for machines with status='Write-Off' and inserts them into `eeportal.write_off_tbl` if they don't already exist.

### 7.2 TNR Machine Management

**Purpose:** CRUD management of Taping & Reel (TNR) machines — the primary production equipment.

**Data Source:** `server25.machine_list`

**Features:**
- **List** — Paginated, searchable, sortable DataTable
- **Create** — Add new machine with validation for duplicate machine_num, pmnt_no, serial, cn_no
- **Edit** — Update all machine fields with validation
- **Delete** — Soft/hard deletion
- **CSV Export** — Via DataTableService
- **Dropdown Filters** — Dynamically populated from distinct values in each column (model, platform, feed type, manufacturer, status, location, factory, oem, ownership)

**Dropdown Data (populated on page load):**
```php
$model = DB::connection('server25')->table('machine_list')
    ->whereNotNull('model')
    ->whereNotIn('model', ['', 'N/A', ' - ', '- ', ' -', '-', 'to be UPDATE'])
    ->distinct()
    ->orderBy('model')
    ->pluck('model', 'model');
```
(Same pattern for platform, feed_type, manufacturer, status, location, factory, oem, ownership)

### 7.3 Non-TNR Machine Management

**Purpose:** CRUD management of auxiliary manufacturing equipment (non-taping/reel machines).

**Data Source:** `server25.machine_non_tnr_list`

**Key Fields:** machine_num, machine_name, location, serial, pmnt_no, frequency, model, cn_no, manufacturer, remarks

**Dropdown Filters:** machine_name, location, frequency, model, manufacturer, remarks

### 7.4 Hard Down Report

**Purpose:** Track machine breakdowns (hard downs) with full resolution lifecycle management.

**Workflow:**
```
Machine Breakdown
      │
      ▼
Create Hard Down Record
  ├── Select machine from Active list (server25.machine_list)
  ├── Fill: platform, model, location, pmnt_no, package, process, problem, status
  └── Auto-update machine_list.status to breakdown status
      │
      ▼
↓ Breakdown Status ↓ → Resolution (Handle)
  ├── Form: identified_error, solution_remarks, status (resolved), optional image attachment
  ├── Creates harddown_history record
  ├── Updates machine_list.status back to Active
  └── Updates harddown_tbl.status
      │
      ▼
↓ Resolution History ↓ → View per harddown_id
  ├── JSON endpoint: GET /harddown/{id}/history
  └── Returns all history entries with attachment URLs
```

**Image Attachment:** Stored in `storage/app/public/attachments/`, served via `storage/` symlink. Max 2MB, image only.

**Data Sources:**
- `eeportal.harddown_tbl` — Active breakdowns
- `eeportal.harddown_history` — Resolution history with attachments
- `server25.machine_list` — Machine reference for status sync

**Delete Flow:**
1. Delete associated attachments from storage
2. Reset machine_list.status to 'ACTIVE'
3. Delete harddown_history records
4. Delete harddown_tbl record

### 7.5 Write-Off Management

**Purpose:** Manage the asset disposal lifecycle for decommissioned machines.

**Workflow:**
```
Machine identified for write-off
      │
      ▼
Create Write-Off Record
  ├── Select machine from Active list
  ├── Fill: qty, serial_no, description (machine_num), date_manufactured
  └── Auto-update machine_list (server25) status to 'Write-Off'
      │
      ▼
Record in write_off_tbl (eeportal)
      │
      ▼
Optional: Delete Write-Off → Restore machine status to 'Active'
```

**Auto-Sync on Dashboard:** When Dashboard loads, it automatically detects machines where `status = 'Write-Off'` in `server25.machine_list` and inserts them into `eeportal.write_off_tbl` if they don't already exist.

### 7.6 DTHM Inventory

**Purpose:** Track calibration inventory for Digital Thermometers, Hygrometers, Multimeters (DTHM).

**Data Source:** `eeportal.dthm_inventory_tbl`

**Key Fields:**
- Equipment: description, type, manufacturer, model, control_no, serial_no
- Calibration: cal_date, cal_due, cal_interval, status
- Location: ip_address, location
- Reference Instrument: instrument, description, model, serial_no, control_no, accuracy, cal dates
- Quality: tracebility, calibrated_by, reviewed_by, report_no

**Features:**
- CRUD with DataTable pagination/search
- CSV export
- Status tracking

### 7.7 Ionizer Lists

**Purpose:** Track ESD (Electrostatic Discharge) ionizer equipment used in sensitive manufacturing areas.

**Data Source:** `eeportal.machine_list` filtered by `machine_type IN ('IONIZER', 'Air Ionizer')`

**Key Additional Fields (vs TNR machine_list):**
- PM Personnel (assigned technician)
- Financial: unit_price, acquired_amount, useful_life, monthly_depreciation, netbook_value
- Operational: cap_shift, cap_delay, cap_mo, spph, power_consumption
- Acquisition: acquired_from, acquisition_type, acquired_date, purpose_acquisition

**Dropdown Filters:** status, model, machine_type, oem, company_rec_id, customer_rec_id, orig_loc, site_loc, location, pm

### 7.8 Admin Management

**Purpose:** Manage system administrators and their roles.

**Role-Based Access:** Only users with `emp_role` IN ('superadmin', 'admin', 'pmtech', 'seniortech') can access.

**Features:**
- **List Admins** — Paginated list filtered to 'admin' and 'engineer' roles
- **Add Admin** — Search Employees (Equipment Engineering dept, active, not already admin) → select → assign role
- **Remove Admin** — Delete from admin table
- **Change Role** — Update emp_role; self-role change updates session immediately

### 7.9 Profile Management

**Purpose:** User profile viewing and password change.

**Features:**
- **View Profile** — Query employee_masterlist for current user's EMPLOYID, EMPNAME, JOB_TITLE, DEPARTMENT, PRODLINE, STATION, DATEHIRED, EMAIL
- **Change Password** — Validate current password (plain text comparison), update with new password (with confirmation)

---

## 8. Frontend Architecture

### 8.1 Component Hierarchy

```
App.jsx (Inertia Bootstrap)
└── Auth/Login.jsx (Unauthenticated)
└── AuthenticatedLayout.jsx
    ├── Sidebar/
    │   ├── SideBar.jsx (main sidebar wrapper)
    │   ├── Navigation.jsx (nav links with role-based rendering)
    │   ├── SidebarLink.jsx (individual link)
    │   └── Dropdown.jsx (dropdown submenu)
    ├── NavBar.jsx (top bar with user info)
    ├── LoadingScreen.jsx
    │
    └── [Page Content]
        ├── Dashboard.jsx
        │   └── PieTableCard.jsx (reusable pie+table card)
        │   └── MultiPieTableCard.jsx (multi-pie+table card)
        ├── machine/TnrMachine.jsx
        ├── machine/NonTnrMachine.jsx
        ├── machine/HardDown.jsx
        ├── machine/WriteOff.jsx
        ├── machine/ionizerLists.jsx
        ├── Dthm/DthmList.jsx
        ├── Admin/Admin.jsx
        ├── Admin/NewAdmin.jsx
        ├── Profile.jsx
        ├── Unauthorized.jsx
        └── Maintenance.jsx
```

### 8.2 State Management

| State Type | Method | Purpose |
|-----------|--------|---------|
| Server State | Inertia props (`usePage().props`) | Table data, filters, user data |
| Form State | `useForm()` (Inertia) | Add/edit forms with validation |
| Local UI State | `useState()` | Modal visibility, search input |
| Routing | Inertia `router` / `route()` | SPA navigation |
| Session Token | `localStorage` | `authify-token` for cross-system SSO |

### 8.3 Role-Based UI Rendering

The sidebar (`Navigation.jsx`) conditionally renders links based on user role:

```javascript
// Example: TNR/Non-TNR machine links
{(["superadmin", "admin", "engineer"].includes(emp_data?.emp_role) ||
  (["pmtech"].includes(emp_data?.emp_role) &&
   ["1742"].includes(emp_data?.emp_id))) && (
  <SidebarLink href={route("tnr.machine.index")} ... />
  <SidebarLink href={route("non.tnr.machine.index")} ... />
)}

// Ionizer link (always visible to specified roles)
{(["superadmin", "admin", "engineer"].includes(emp_data?.emp_role) ||
  ["17807", "1328", "1836"].includes(emp_data?.emp_id)) && (
  <SidebarLink href={route("ionizer.list.index")} ... />
)}

// Admin management (highest privilege only)
{(["superadmin", "admin", "engineer"].includes(emp_data?.emp_role) ||
  (["pmtech"].includes(emp_data?.emp_role) &&
   ["1742"].includes(emp_data?.emp_id))) && (
  <SidebarLink href={route("admin")} ... />
)}
```

### 8.4 DataTable Pattern

All list pages follow a consistent DataTable pattern via `DataTableService`:

```
Page loads
  │
  ├── Backend: DataTableService::handle(request, connection, table, options)
  │     ├── Applies search filters (like %keyword%)
  │     ├── Applies date range (if enabled)
  │     ├── Applies sorting
  │     ├── Applies custom conditions (closure)
  │     └── Returns paginated result + columns metadata
  │
  ├── Inertia renders page with tableData, tableFilters props
  │
  └── Frontend: DataTable component handles:
        ├── Pagination controls
        ├── Search input → triggers Inertia visit with query params
        ├── Column sorting
        ├── Per-page selection
        └── CSV export button
```

---

## 9. Data Flow & Services

### 9.1 DataTableService

**Location:** `app/Services/DataTableService.php`

**Purpose:** Centralized service for paginated, searchable, sortable data tables with CSV export support.

**Method Signature:**
```php
public function handle(
    Request $request,
    string $connectionName,    // Database connection key
    string $tableName,         // Table to query
    array $options = []        // Conditions, searchColumns, joins, dateColumn, exportColumns, filename
): array|StreamedResponse
```

**Options Array:**
```php
[
    'conditions' => Closure,          // Additional query constraints
    'searchColumns' => string[],      // Columns to search (default: all)
    'joins' => [                      // Optional joins
        ['table' => 'x', 'first' => 'x.id', 'operator' => '=', 'second' => 'y.x_id', 'type' => 'join']
    ],
    'dateColumn' => 'created_at',     // Date filter column
    'exportColumns' => ['col1', ...], // CSV export columns (default: all)
    'filename' => 'export',           // Custom CSV filename
    'defaultSortBy' => 'id',
    'defaultSortDirection' => 'desc',
]
```

**CSV Export Flow:**
```php
if ($request->boolean('export')) {
    // Returns StreamedResponse directly
    return $this->exportCsv($query->get(), $exportColumns, $tableName, $filename);
}
// Otherwise returns paginated array
return ['data' => $query->paginate($perPage), 'columns' => $columns];
```

### 9.2 Form Submission Pattern

All CRUD operations follow Inertia's form submission pattern:

```javascript
// Frontend
const { data, setData, post, processing, errors } = useForm({...});
const submit = (e) => {
    e.preventDefault();
    post(route('tnr.machine.store'));
};

// Backend (Controller)
public function store(Request $request)
{
    DB::connection('server25')->table('machine_list')->insert(
        array_merge($request->all(), ['created_by' => session('emp_data')['emp_name']])
    );
    return redirect()->route('tnr.machine.index')->with('success', '...');
}
```

### 9.3 Cross-Database Synchronization

Several operations trigger cross-database updates:

| Trigger Action | Source DB | Target DB | Operation |
|---------------|-----------|-----------|-----------|
| Dashboard Load | server25.machine_list | eeportal.write_off_tbl | Insert Write-Off machines |
| Hard Down Create | HardDownController | server25.machine_list | Update status to breakdown |
| Hard Down Handle | HardDownController | server25.machine_list | Update status to Active |
| Hard Down Delete | HardDownController | server25.machine_list | Reset status to ACTIVE |
| Write-Off Create | WriteOffController | server25.machine_tnr_list | Update status to Write-Off |
| Write-Off Delete | WriteOffController | server25.machine_tnr_list | Update status to Active |

---

## 10. Middleware Pipeline

### Global Middleware Stack (`Kernel.php`)
```php
protected $middleware = [
    TrustProxies,
    HandleCors,
    PreventRequestsDuringMaintenance,
    ValidatePostSize,
    TrimStrings,
    ConvertEmptyStringsToNull,
];
```

### Web Middleware Group
```php
'web' => [
    EncryptCookies,
    AddQueuedCookiesToResponse,
    StartSession,
    ShareErrorsFromSession,    // Required for Inertia
    VerifyCsrfToken,
    SubstituteBindings,
];
```

### Route Middleware (Aliases)

| Alias | Class | Purpose |
|-------|-------|---------|
| `emp.auth` | `AuthTokenMiddleware` | Validates auth_sessions token in session |
| `admin` | `AdminMiddleware` | Checks emp_role is admin-level |

### Middleware Execution Flow for Protected Routes

```
Request arrives
  │
  ├── 1. StartSession → Load Laravel session
  ├── 2. ShareErrorsFromSession → Flash errors for Inertia
  ├── 3. VerifyCsrfToken → CSRF protection for POST/PUT/DELETE
  │
  └── Route matched → Apply route middleware:
        ├── emp.auth (AuthTokenMiddleware)
        │     └── Check session('auth_token') exists & valid in DB
        │
        ├── admin (AdminMiddleware) [optional]
        │     └── Check emp_data.emp_role IN ['superadmin', 'admin', ...]
        │
        └── Controller executed → Response returned via Inertia
```

---

## 11. Security Implementation

### 11.1 Authentication Security
- **Token-based sessions** — 40-character random tokens stored in database
- **IP & User-Agent tracking** — Every session records login IP, hostname, and user-agent
- **Session cleanup** — Old sessions (>30 min) automatically cleaned on logout
- **Shortcut passwords** — Only `061424` and `0` allowed as bypass (legacy support)

### 11.2 Authorization
- **Route middleware** — `emp.auth` validates session, `admin` checks role
- **Frontend guards** — Conditional rendering in sidebar, but backend always validates
- **Role whitelist** — `['superadmin', 'admin', 'engineer', 'pmtech', 'seniortech']`
- **PMTech restriction** — Additional emp_id check (1742) for full access

### 11.3 CSRF Protection
- Standard Laravel CSRF token verification on all state-changing requests
- Inertia automatically includes CSRF token in requests

### 11.4 Input Validation
- Laravel form request validation on all store/update operations
- File upload validation: images only, max 2MB
- String escaping via `real_escape_string` equivalent (parameterized queries via Query Builder)

### 11.5 Session Security
- Session ID regenerated on login/logout
- HTTP-only cookies for session management
- Token stored in Laravel session (not exposed to client JavaScript except via Inertia)

---

## 12. Installation & Setup

### Prerequisites
- PHP ^8.2
- Composer 2.x
- Node.js 18+ / npm
- MySQL 8.0+ or MariaDB 10.6+

### Installation Steps

```bash
# 1. Clone the repository
git clone <repository-url> mc_inventory
cd mc_inventory

# 2. Install PHP dependencies
composer install

# 3. Install Node.js dependencies
npm install

# 4. Create environment file
cp .env.example .env

# 5. Generate application key
php artisan key:generate

# 6. Configure .env with your database connections
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=mc_inventory
DB_USERNAME=root
DB_PASSWORD=

# Additional databases
EEDB_HOST=192.168.x.x
EEDB_DATABASE=eeportal
MCDB_HOST=192.168.x.x
MCDB_DATABASE=server25
MDB_HOST=192.168.x.x
MDB_DATABASE=masterlist
ADB_HOST=192.168.x.x
ADB_DATABASE=authify

# 7. Create required tables
# Run System_Tables.sql to create:
#   - admin table (in your application database)

# 8. Build frontend assets
npm run build

# 9. Start the development server
composer run dev
# OR for production:
# php artisan serve
```

### Required Tables Checklist

- [ ] `admin` — System administrators with role assignments
- [ ] `auth_sessions` — Active session tokens
- [ ] `server25.machine_list` — TNR machine data
- [ ] `server25.machine_non_tnr_list` — Non-TNR machine data
- [ ] `eeportal.harddown_tbl` — Hard down records
- [ ] `eeportal.harddown_history` — Hard down resolution history
- [ ] `eeportal.write_off_tbl` — Write-off records
- [ ] `eeportal.dthm_inventory_tbl` — DTHM calibration inventory
- [ ] `masterlist.employee_masterlist` — Employee authentication data

---

## 13. Directory Map

```
mc_inventory/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Auth/
│   │   │   │   └── AuthenticatedSessionController.php  # Login/Logout
│   │   │   ├── Dthm/
│   │   │   │   └── DthmListController.php              # DTHM CRUD
│   │   │   ├── General/
│   │   │   │   ├── AdminController.php                  # Admin management
│   │   │   │   └── ProfileController.php                # Profile/Password
