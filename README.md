# CrediHub – Personal Finance & Loan Management App

**CrediHub** is a personal finance and loan management mobile application built with React Native and Expo. It helps users manage their loans, calculate payments, submit loan applications, and track repayment progress.

The application includes secure user authentication, biometric login, a loan calculator, loan management, profile settings, and payment functionality. It uses Supabase for backend services and integrates Stripe for payment processing.

CrediHub aims to make personal loan management simple, accessible, and convenient through a modern and user-friendly mobile experience.

**📱 Download Android APK:** [Download CrediHub v1.0.0](https://github.com/elitsa7/CrediHubMobile/releases/tag/v1.0.0)

*Download the APK from the Assets section of the release and install it on your Android device.*

# React Native – Exam Project

# Functional Guide

## 1. Project Overview

**Application Name:**

CrediHub

**Application Category / Topic:**

Finance / Loan Management

**Main Purpose:**

CrediHub is a mobile application designed to help users manage their personal loans. It allows users to calculate loan payments, submit loan applications, track repayments and manage their financial information in one place.

## 2. User Access & Permissions

### Guest (Not Authenticated)

**Available screens or actions:**

- Login screen.
- Registration screen.
- Password recovery.
- Email confirmation.

Guests cannot access the main application without an authenticated session.

### Authenticated User

**Main sections / tabs:**

- Home
- Loans
- Calculator
- Profile

**Details screens:**

- Loan Details
- Apply for Loan
- Payment
- Payment Success
- Edit Profile
- Security Settings

**Create / Edit / Delete actions:**

- Submit loan applications.
- Update personal information and profile picture.
- Change email and password.
- Make installment payments.
- Mark notifications as read or delete them.

## 3. Authentication & Session Handling

### Authentication Flow

1. When the application starts, it checks for an existing Supabase session.
2. If a valid session exists, the user is redirected to the main application. Otherwise, the login screen is displayed.
3. New users can register and must confirm their email before logging in.
4. After successful login, the user gains access to the application.
5. On logout, the Supabase session is terminated and the user is redirected to the login screen.

### Session Persistence

**How is the user session stored?**

The Supabase session is stored locally using Expo SQLite's localStorage adapter. Automatic token refresh is enabled.

**How is automatic login handled after app restart?**

When the application restarts, Supabase restores the saved session. If the session is valid, the user can continue without logging in again.

## 4. Navigation Structure

### Root Navigation Logic

**How is navigation split between authenticated and unauthenticated users?**

Expo Router checks the authentication state through AuthContext.

Unauthenticated users are redirected to the login screen. Authenticated users can access the main application. Protected routes prevent access without an active session.

### Main Navigation

**Describe the main navigation structure:**

The application uses a bottom Tab Navigator with four main sections:

1. Home
2. Loans
3. Calculator
4. Profile

### Nested Navigation

**Is there nested navigation (e.g. Stack inside a Tab)?**

Yes. The application uses Stack navigation together with Tab navigation.

**What type of screens are included?**

The Stack Navigator handles additional screens such as loan details, loan applications, payments, profile editing and security settings.

## 5. List → Details Flow

### List / Overview Screen

**What type of data is displayed?**

The Loans screen displays the user's active and completed loans, including loan amounts, interest rates and repayment periods.

**How does the user interact with the list?**

Users can select a loan to open its details. The list also supports pull-to-refresh to load updated information from Supabase.

### Details Screen

**How is navigation triggered?**

Navigation is triggered when the user selects a loan from the Loans screen.

**What data is received via route parameters?**

The selected loan's ID is passed through the route parameter `id`. The Details screen uses it to retrieve the loan and its installments from Supabase.

## 6. Data Source & Backend

### Backend Type

**Real backend (Firebase or equivalent)**

Supabase is used as the real backend.

It provides authentication, database operations and file storage. Supabase Edge Functions handle server-side operations, while Stripe is integrated for payment processing.

### Stripe Test Payments

The application uses Stripe Test Mode for testing the payment functionality.

To test a successful payment, use the following test card details:

- **Card number:** `4242 4242 4242 4242`
- **Expiry date:** Any future date (e.g. `12/30`)
- **CVC:** Any 3 digits (e.g. `123`)
- **ZIP / Postal code:** Any value (e.g. `1000`)

These are Stripe test card details. No real payment is processed when using Stripe Test Mode.

## 7. Data Operations (CRUD)

**Describe the implemented data operations:**

### Read (GET)

**Where is data fetched and displayed?**

Data is fetched from Supabase and displayed in the Home, Loans, Loan Details and Profile screens. Notifications are also retrieved from the database.

### Create (POST)

**How does the user create new data?**

Users can submit loan applications through the application form. When an application is approved, the application creates a loan and its repayment installments in Supabase. Payment requests and notifications are also created through the application flow.

### Update / Delete (Mutation)

**Which operation is implemented (Update and/or Delete)?**

Both Update and Delete operations are implemented.

Update is used for profile information, loan application status, installment-related data and notifications. Delete is available for notifications.

**How is the UI updated after the change?**

After a successful operation, the application updates the local state or reloads the relevant data from Supabase. This keeps the displayed information in sync with the database.

## 8. Forms & Validation

### Forms Used

The application includes the following forms:

- Login form.
- Registration form.
- Password recovery form.
- Loan application form.
- Loan calculator inputs.
- Profile editing form.
- Email and password update forms.

## 9. List all forms in the application:

### Validation Rules

**Full Name:**
- Required.
- Must contain at least three name parts.

**Email:**
- Required.
- Must have a valid email format.

**Phone Number:**
- Must match a valid Bulgarian mobile number format.

**Password (multiple validation rules):**
- Required.
- Minimum 8 characters.
- At least one uppercase letter.
- At least one lowercase letter.
- At least one number.

**Loan Application:**
- Monthly income must be a valid positive number.
- Employment type must be selected.
- Workplace is required unless the user selects unemployed.
- Loan purpose must be selected.

## 10. Native Device Features

### Used Native Feature(s)

- Biometrics (Facial Recognition).
- Image Picker.
- Push Notifications.

### Usage Description

**Where is it used?**

Biometric authentication is available in the Security screen. Image Picker is used when editing the user's profile. Push notifications are registered after successful authentication.

**What functionality does it provide?**

Facial recognition allows users to unlock the application without entering their password every time. Image Picker allows users to select a profile picture from their device gallery. Push notifications allow the application to receive notifications on supported devices.

## 11. Typical User Flow

Describe a normal user journey through the app:

1. The user registers an account and confirms their email address.
2. The user logs in and accesses the Home dashboard.
3. The user calculates a loan and submits an application.
4. The user reviews the application result and, if approved, finds the loan in the Loans section.
5. The user opens the loan details, checks the repayment schedule and can make an installment payment.

## 12. Error & Edge Case Handling

**Authentication errors:**

Invalid login details, unconfirmed email addresses and expired sessions are handled with appropriate error messages or redirects. Biometric authentication failures are also handled, with password authentication available when required.

**Network or data errors:**

The application displays loading indicators while retrieving data. If a request fails, an error message is shown instead of displaying incorrect information.

**Empty or missing data states:**

When no loans, installments or notifications are available, the application displays an appropriate empty state. Missing loan information is handled without crashing the application.
