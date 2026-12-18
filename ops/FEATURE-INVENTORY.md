| Kind | Route | Access | E2E specs that open it |
|---|---|---|---|
| page | `/` | public | emergency-removal, health-hub, home, languages, lifestyle, navigation, payments-methods, payments, policies-cod, scope-v12 |
| page | `/about` | public | navigation |
| page | `/about/our-approach` | public | **none found** |
| page | `/about/practitioner-standards` | public | **none found** |
| page | `/account` | patient | care-portal, clinical, emergency-removal, functional-review, health-hub, languages, mens, navigation, owner-decisions, patient-auth, patient-registry, privacy-stories, responsive-report, scope-v13, urls |
| page | `/account/address` | patient | **none found** |
| page | `/account/appointments` | patient | responsive-report, scope-v13 |
| page | `/account/care` | patient | care-portal, owner-decisions, responsive-report |
| page | `/account/family` | patient | responsive-report, scope-v13 |
| page | `/account/guidance` | patient | **none found** |
| page | `/account/notifications` | patient | emergency-removal, functional-review, responsive-report |
| page | `/account/notifications/settings` | patient | emergency-removal, functional-review |
| page | `/account/orders` | patient | responsive-report |
| page | `/account/privacy` | patient | clinical, navigation, privacy-stories, responsive-report |
| page | `/account/private-enquiries` | patient | mens |
| page | `/account/private-enquiries/[ref]` | patient | mens |
| page | `/account/profile` | patient | emergency-removal, languages, patient-auth, responsive-report, urls |
| page | `/activate/[token]` | via findInvite | users-comms |
| page | `/admin` | admin:access | admin-roles, anatomy, ayurveda, clinical, cms-phase0, condition-libraries, emergency-removal, functional-review, health-hub, knowledge, languages, lifestyle, marketing, mens, owner-decisions, patient-auth, patient-registry, payments-methods, payments, physio, policies-cod, practitioner-management, privacy-stories, release-security, responsive-report, scope-v12, scope-v13, security, urls, users-comms, wellness |
| page | `/admin/anatomy` | content:edit | anatomy, cms-phase0 |
| page | `/admin/anatomy/[id]` | content:edit | anatomy, cms-phase0 |
| page | `/admin/appointments` | appointments:manage | admin-roles, responsive-report |
| page | `/admin/approvals` | admin:access | admin-roles, cms-phase0, owner-decisions, responsive-report, scope-v12 |
| page | `/admin/audit` | audit:view | admin-roles, cms-phase0, privacy-stories, release-security, responsive-report |
| page | `/admin/banners` | site:manage | cms-phase0, lifestyle |
| page | `/admin/communications` | comms:send | marketing, users-comms |
| page | `/admin/communications/[id]` | comms:send | marketing, users-comms |
| page | `/admin/conditions` | content:edit | admin-roles, cms-phase0, condition-libraries, health-hub, owner-decisions, responsive-report |
| page | `/admin/conditions/[id]` | admin:access | admin-roles, cms-phase0, condition-libraries, health-hub, owner-decisions, responsive-report |
| page | `/admin/conditions/groups` | site:manage | admin-roles, cms-phase0, owner-decisions, responsive-report |
| page | `/admin/conditions/new` | content:edit | condition-libraries, health-hub, owner-decisions |
| page | `/admin/countries` | countries:manage | admin-roles, emergency-removal, payments-methods, policies-cod, scope-v12 |
| page | `/admin/countries/addresses` | countries:manage | **none found** |
| page | `/admin/coupons` | products:manage | **none found** |
| page | `/admin/email` | notifications:manage | cms-phase0 |
| page | `/admin/enquiries` | appointments:manage | health-hub, knowledge, lifestyle |
| page | `/admin/inventory` | products:manage | **none found** |
| page | `/admin/knowledge` | content:edit | admin-roles, ayurveda, cms-phase0, knowledge, physio, responsive-report, urls, wellness |
| page | `/admin/knowledge/[id]` | content:edit | admin-roles, ayurveda, cms-phase0, knowledge, physio, responsive-report, urls, wellness |
| page | `/admin/knowledge/categories` | site:manage | ayurveda, cms-phase0, physio, wellness |
| page | `/admin/knowledge/faqs` | content:edit | cms-phase0 |
| page | `/admin/knowledge/faqs/[id]` | content:edit | cms-phase0 |
| page | `/admin/knowledge/faqs/new` | content:edit | **none found** |
| page | `/admin/knowledge/new` | content:edit | cms-phase0, knowledge, wellness |
| page | `/admin/library` | content:edit | cms-phase0, responsive-report, scope-v12 |
| page | `/admin/library/[id]` | admin:access | cms-phase0, responsive-report, scope-v12 |
| page | `/admin/library/new` | content:edit | scope-v12 |
| page | `/admin/manage-patients/[id]` | patients:read | clinical |
| page | `/admin/manage-patients/[id]/record` | via requireClinical | clinical |
| page | `/admin/marketing` | marketing:manage | marketing |
| page | `/admin/marketing/campaigns/[id]` | marketing:manage | marketing |
| page | `/admin/marketing/templates/[id]` | marketing:manage | marketing |
| page | `/admin/notifications` | notifications:manage | admin-roles |
| page | `/admin/orders` | orders:manage | admin-roles, payments-methods, payments, responsive-report |
| page | `/admin/orders/[id]` | orders:manage | admin-roles, payments-methods, payments, responsive-report |
| page | `/admin/patients` | patients:read | admin-roles, cms-phase0, marketing, mens, patient-auth, patient-registry, responsive-report, users-comms |
| page | `/admin/patients/[id]` | patients:read | admin-roles, cms-phase0, marketing, mens, patient-auth, patient-registry, responsive-report, users-comms |
| page | `/admin/patients/[id]/account` | patients:read | admin-roles, cms-phase0, marketing, mens, patient-auth, patient-registry, responsive-report, users-comms |
| page | `/admin/patients/[id]/edit` | patients:create | admin-roles, cms-phase0, marketing, mens, patient-auth, patient-registry, responsive-report, users-comms |
| page | `/admin/patients/[id]/history` | patients:read | admin-roles, cms-phase0, marketing, mens, patient-auth, patient-registry, responsive-report, users-comms |
| page | `/admin/patients/new` | patients:create | patient-registry |
| page | `/admin/payments` | orders:manage | payments-methods, payments |
| page | `/admin/policies` | clinic:manage | policies-cod |
| page | `/admin/practitioners` | doctors:manage,practitioners:verify | admin-roles, functional-review, owner-decisions, practitioner-management, responsive-report, scope-v13 |
| page | `/admin/practitioners/[id]` | doctors:manage,practitioners:verify | admin-roles, functional-review, owner-decisions, practitioner-management, responsive-report, scope-v13 |
| page | `/admin/practitioners/new` | doctors:manage | admin-roles, practitioner-management |
| page | `/admin/privacy` | privacy:cases | privacy-stories |
| page | `/admin/privacy/[id]` | privacy:cases | privacy-stories |
| page | `/admin/privacy/incidents` | privacy:incidents | privacy-stories |
| page | `/admin/privacy/incidents/[id]` | privacy:incidents | privacy-stories |
| page | `/admin/private-enquiries` | private:manage | admin-roles |
| page | `/admin/private-enquiries/[ref]` | private:manage | admin-roles |
| page | `/admin/products` | products:manage | cms-phase0, scope-v12, scope-v13 |
| page | `/admin/products/[id]` | admin:access | cms-phase0, scope-v12, scope-v13 |
| page | `/admin/products/new` | products:manage | scope-v13 |
| page | `/admin/redirects` | urls:manage | admin-roles, cms-phase0, urls |
| page | `/admin/reports` | reports:view | cms-phase0 |
| page | `/admin/settings` | clinic:manage | release-security, responsive-report |
| page | `/admin/staff` | staff:manage | admin-roles, cms-phase0, release-security, responsive-report, security, users-comms |
| page | `/admin/staff/[id]` | staff:manage | admin-roles, cms-phase0, release-security, responsive-report, security, users-comms |
| page | `/admin/stories` | STORY_PERMS | privacy-stories |
| page | `/admin/stories/[id]` | STORY_PERMS | privacy-stories |
| page | `/admin/stories/consents` | stories:source | privacy-stories |
| page | `/admin/stories/submissions/[id]` | stories:source | privacy-stories |
| page | `/admin/translations` | translations:edit | admin-roles, languages |
| page | `/admin/translations/content` | translations:edit | languages |
| page | `/anatomy` | public | anatomy, owner-decisions |
| page | `/anatomy/[system]` | public | anatomy, owner-decisions |
| page | `/anatomy/organs/[part]` | public | anatomy, owner-decisions |
| api GET | `/api/admin/audit/export` | session-aware | privacy-stories, release-security |
| api GET | `/api/admin/enquiries/[id]/label` | session-aware | knowledge |
| api GET | `/api/admin/enquiries/export` | session-aware | knowledge |
| api GET | `/api/admin/payment-proof/[id]` | session-aware | payments-methods |
| api GET | `/api/admin/stories/consent-receipt` | session-aware | privacy-stories |
| api GET | `/api/admin/stories/file` | session-aware | privacy-stories |
| api GET | `/api/admin/translations/content/export` | session-aware | languages |
| api GET | `/api/admin/translations/export` | session-aware | languages |
| api GET | `/api/anatomy/diagrams/[id]` | session-aware | anatomy |
| api GET | `/api/banners/[id]` | session-aware | **none found** |
| api GET | `/api/care-documents/[id]` | session-aware | care-portal |
| api GET | `/api/documents/[id]` | session-aware | **none found** |
| api  | `/api/emergency/[[...rest]]` | public | emergency-removal |
| api GET | `/api/health` | public | monitoring |
| api GET | `/api/me/export` | session-aware | care-portal, patient-auth, privacy-stories |
| api POST | `/api/payments/webhook/[provider]` | public +signature | payments-methods, payments |
| api GET | `/api/practitioner-documents/[id]` | session-aware | **none found** |
| api GET | `/api/stories/consent-receipt` | public | privacy-stories |
| api GET | `/api/stories/media/[id]` | public | privacy-stories |
| api POST,GET | `/api/unsubscribe/[token]` | public | marketing |
| api POST | `/api/webhooks/resend` | via verifyResendSignature +signature | cms-phase0 |
| page | `/appointments/book` | session-aware | find-practitioner, functional-review, mens, navigation, patient-registry, scope-v13, urls |
| page | `/appointments/book` | public | find-practitioner, functional-review, mens, navigation, patient-registry, scope-v13, urls |
| page | `/appointments/physiotherapy` | public | **none found** |
| page | `/ask-parmsukh` | session-aware | health-hub, navigation |
| page | `/cart` | public | health-hub, home, scope-v12 |
| page | `/checkout` | session-aware | health-hub, payments-methods, payments, policies-cod, privacy-stories |
| page | `/checkout/pay` | session-aware | payments-methods |
| page | `/checkout/return` | session-aware | payments-methods, payments |
| page | `/conditions` | public | condition-libraries, health-hub, home, languages, mens, owner-decisions, urls |
| page | `/conditions/[slug]` | public | condition-libraries, health-hub, home, languages, mens, owner-decisions, urls |
| page | `/conditions/category/[slug]` | public | condition-libraries |
| page | `/confirm-email-change/[token]` | public | **none found** |
| page | `/contact` | public | home |
| page | `/find-care` | public | find-practitioner, functional-review, home, physio, scope-v13 |
| page | `/find-care/physiotherapists` | public | physio |
| page | `/find-care/practitioners` | public | find-practitioner, functional-review, home, scope-v13 |
| page | `/forgot-password` | public | patient-auth |
| page | `/health-guidance` | public | emergency-removal, navigation, scope-v12 |
| page | `/health-stories` | public | privacy-stories |
| page | `/health-stories/[slug]` | public | privacy-stories |
| page | `/health-stories/consent` | public | privacy-stories |
| page | `/health-stories/privacy` | public | privacy-stories |
| page | `/health-stories/submit` | session-aware | privacy-stories |
| page | `/health/mens-health` | public | home, mens, urls |
| page | `/health/mens-health/category/[slug]` | public | mens, urls |
| page | `/health/mens-health/faq` | public | mens |
| page | `/health/mens-health/private-help` | session-aware | mens |
| page | `/help/faqs` | public | navigation, urls |
| page | `/knowledge` | public | ayurveda, cms-phase0, home, knowledge, lifestyle, physio, scope-v12, scope-v13, urls, wellness |
| page | `/knowledge/[slug]` | public | ayurveda, cms-phase0, home, knowledge, lifestyle, physio, scope-v12, scope-v13, urls, wellness |
| page | `/knowledge/articles` | public | **none found** |
| page | `/knowledge/evidence-guide` | public | **none found** |
| page | `/knowledge/exercise-library` | public | physio |
| page | `/knowledge/exercises/[slug]` | public | physio, urls |
| page | `/knowledge/health-library` | public | home, scope-v12, scope-v13 |
| page | `/knowledge/homoeopathy` | public | knowledge, urls, wellness |
| page | `/knowledge/homoeopathy/ask` | session-aware | knowledge |
| page | `/knowledge/homoeopathy/faq` | public | knowledge, urls |
| page | `/knowledge/medicine-label-guide` | public | knowledge |
| page | `/knowledge/physiotherapy-conditions` | public | physio |
| page | `/login` | public | care-portal, clinical, emergency-removal, functional-review, languages, mens, navigation, owner-decisions, patient-auth, patient-registry, privacy-stories, responsive-report, scope-v13, security, urls, users-comms |
| page | `/medical-disclaimer` | public | **none found** |
| page | `/newsletter` | public | marketing |
| page | `/newsletter/confirm/[token]` | public | **none found** |
| page | `/orders/track` | public | home |
| page | `/policies/[slug]` | public | policies-cod |
| page | `/practitioner` | practitioner | care-portal, clinical, find-practitioner, functional-review, health-hub, home, mens, owner-decisions, practitioner-management, responsive-report, scope-v13 |
| page | `/practitioner-invite/[token]` | via findPractitionerLink | practitioner-management |
| page | `/practitioner/appointments` | practitioner | responsive-report, scope-v13 |
| page | `/practitioner/availability` | practitioner | **none found** |
| page | `/practitioner/locations` | practitioner | **none found** |
| page | `/practitioner/patients` | practitioner | care-portal, clinical, functional-review, owner-decisions, responsive-report |
| page | `/practitioner/patients/[id]` | via requireClinical | care-portal, clinical, functional-review, owner-decisions, responsive-report |
| page | `/practitioner/private-enquiries` | practitioner | mens |
| page | `/practitioner/private-enquiries/[ref]` | practitioner | mens |
| page | `/practitioner/profile` | practitioner | responsive-report, scope-v13 |
| page | `/practitioners/[slug]` | public | find-practitioner, functional-review, health-hub, home, scope-v13 |
| page | `/practitioners/join` | public | scope-v13 |
| page | `/privacy` | public | navigation, privacy-stories, urls |
| page | `/privacy/case` | via caseTokenOk | privacy-stories |
| page | `/privacy/policy` | public | **none found** |
| page | `/register` | public | patient-auth, patient-registry, privacy-stories, security |
| page | `/reset-password` | public | patient-auth |
| page | `/reset-password/[token]` | public | patient-auth |
| page | `/search` | public | languages, navigation |
| page | `/shop` | public | health-hub, home, navigation, payments, scope-v12, scope-v13, urls |
| page | `/shop/ayurvedic-products` | public | **none found** |
| page | `/shop/daily-living-aids` | public | **none found** |
| page | `/shop/health-equipment` | public | home, scope-v12, scope-v13 |
| page | `/shop/herbal-products` | public | **none found** |
| page | `/shop/homoeopathic-products` | public | **none found** |
| page | `/shop/natural-products` | public | home, scope-v12 |
| page | `/shop/products/[slug]` | public | health-hub, home, navigation, scope-v12, scope-v13 |
| page | `/shop/walking-aids` | public | scope-v12, urls |
| page | `/staff-invite/[token]` | via findInvite | users-comms |
| page | `/staff-login` | public | anatomy, health-hub, knowledge, languages, lifestyle, mens, patient-auth, physio, practitioner-management, release-security, responsive-report, scope-v12, scope-v13, security, urls, wellness |
| page | `/terms` | public | patient-registry |
| page | `/treatments` | public | ayurveda, home, knowledge, physio, scope-v12, scope-v13, urls, wellness |
| page | `/treatments/ayurveda` | public | ayurveda, home |
| page | `/treatments/ayurveda/[section]` | public | ayurveda, home |
| page | `/treatments/herbal-care` | public | ayurveda, scope-v12 |
| page | `/treatments/homoeopathy` | public | home, knowledge |
| page | `/treatments/natural-wellness` | public | home, wellness |
| page | `/treatments/natural-wellness/category/[slug]` | public | wellness |
| page | `/treatments/natural-wellness/faq` | public | wellness |
| page | `/treatments/natural-wellness/tools` | public | wellness |
| page | `/treatments/physiotherapy` | public | home, physio, scope-v13, urls |
| page | `/treatments/physiotherapy/[section]` | public | home, physio, scope-v13, urls |
| page | `/treatments/physiotherapy/body-parts` | public | physio |
| page | `/treatments/physiotherapy/faq` | public | physio |
| page | `/unsubscribe/[token]` | public | **none found** |
| page | `/verify-email` | public | patient-auth, scope-v13 |
| page | `/verify-email/[token]` | public | patient-auth, scope-v13 |
| page | `/wellness` | public | lifestyle, urls |
| page | `/wellness/[section]` | public | lifestyle, urls |
| page | `/wellness/contact` | session-aware | lifestyle |
| page | `/wellness/faq` | public | **none found** |
| page | `/wellness/tools` | public | lifestyle |

| Action file | Server action | Access check |
|---|---|---|
| account.ts | registerPatient | public |
| account.ts | resendVerification | via limited |
| account.ts | confirmEmailVerification | via checkCode |
| account.ts | loginPatient | public |
| account.ts | requestPasswordReset | via limited |
| account.ts | resetPassword | via checkCode |
| account.ts | changePassword | patient |
| account.ts | requestEmailChange | public |
| account.ts | confirmEmailChange | patient |
| account.ts | registerPractitioner | public |
| account.ts | acceptPractitionerLink | via limited, findPractitionerLink |
| account.ts | acceptPatientInvite | via limited, findInvite |
| account.ts | acceptStaffInvite | via limited, findInvite |
| address.ts | saveMyAddress | patient |
| admin-practitioners.ts | createPractitioner | doctors:manage |
| admin-practitioners.ts | practitionerLinkAction | doctors:manage |
| admin-practitioners.ts | reviewPractitionerDocument | doctors:manage,practitioners:verify |
| admin-practitioners.ts | savePractitionerPermissions | doctors:manage |
| admin-practitioners.ts | adminSaveProfile | doctors:manage |
| admin-practitioners.ts | practitionerDecision | doctors:manage,practitioners:verify |
| admin-practitioners.ts | setPractitionerActive | doctors:manage |
| admin-practitioners.ts | adminUploadDocument | doctors:manage |
| admin-practitioners.ts | adminSaveHours | doctors:manage |
| admin-practitioners.ts | adminAddLeave | doctors:manage |
| admin-practitioners.ts | adminRemoveLeave | doctors:manage |
| admin-practitioners.ts | adminSaveLocation | doctors:manage |
| admin-stories.ts | createStory | stories:edit |
| admin-stories.ts | updateStory | stories:edit |
| admin-stories.ts | suggestFictionalAction | stories:edit |
| admin-stories.ts | storyWorkflow | admin:access |
| admin-stories.ts | uploadStoryMedia | stories:edit |
| admin-stories.ts | storyMediaAction | admin:access |
| admin-stories.ts | recordPaperConsent | stories:source |
| admin-stories.ts | verifyConsent | stories:source |
| admin-stories.ts | staffWithdrawConsent | session-aware |
| admin-stories.ts | declineSubmission | stories:source |
| admin-stories.ts | setStoriesPublic | session-aware |
| admin.ts | createStaff | staff:manage |
| admin.ts | toggleUser | staff:manage |
| admin.ts | resetStaffPassword | staff:manage |
| admin.ts | staffSecurity | staff:manage |
| admin.ts | saveSecurityAlertEmail | clinic:manage |
| admin.ts | saveSettings | clinic:manage |
| admin.ts | createCoupon | products:manage |
| admin.ts | toggleCoupon | products:manage |
| admin.ts | saveProduct | products:manage |
| admin.ts | productTransition | admin:access |
| admin.ts | addBatch | products:manage |
| admin.ts | adjustStock | products:manage |
| admin.ts | createCategory | products:manage |
| admin.ts | updateOrder | orders:manage |
| admin.ts | markRefunded | orders:manage |
| admin.ts | adminAppointment | appointments:manage |
| admin.ts | rescheduleAppointment | appointments:manage |
| admin.ts | receptionBook | appointments:manage |
| admin.ts | adminSlots | appointments:manage |
| admin.ts | sendTestEmail | clinic:manage |
| admin.ts | sendPatientAccessLink | patients:create |
| anatomy.ts | saveAnatomyPage | content:edit |
| anatomy.ts | anatomyTransition | content:edit |
| anatomy.ts | saveDiagram | content:edit |
| anatomy.ts | saveHotspots | content:edit |
| auth.ts | requestOtp | via limited |
| auth.ts | staffLogin | via limited |
| auth.ts | staffVerifyCode | via limited |
| auth.ts | staffVerifyTotp | via limited |
| auth.ts | staffConfirmEnrol | via limited |
| auth.ts | logout | session-aware |
| auth.ts | staffSignIn | public |
| banners.ts | saveBanner | site:manage |
| banners.ts | deleteBanner | site:manage |
| booking.ts | getSlots | public |
| booking.ts | previewCoupon | via limited |
| booking.ts | bookAppointment | via limited |
| booking.ts | cancelMyAppointment | via myAppointment |
| booking.ts | rescheduleMyAppointment | via myAppointment |
| care-documents.ts | uploadCareDocument | via requireClinical |
| clinical.ts | setClinicalConsent | patient |
| clinical.ts | addCaseEntry | via practitioner |
| clinical.ts | startConsultation | via practitioner |
| clinical.ts | saveConsultationNotes | via practitioner |
| clinical.ts | moveConsultation | via practitioner |
| clinical.ts | saveRecommendation | via practitioner |
| clinical.ts | recommendationAction | via practitioner |
| clinical.ts | saveTreatmentPlan | via practitioner |
| clinical.ts | setTreatmentPlanStatus | via practitioner |
| clinical.ts | addFollowUp | via practitioner |
| clinical.ts | moveFollowUp | via practitioner |
| clinical.ts | assignCare | patients:manage |
| clinical.ts | breakGlass | patients:manage |
| comms.ts | saveMessage | comms:send |
| comms.ts | sendDraft | comms:send |
| comms.ts | cancelMessageAction | comms:send |
| conditions.ts | saveCondition | content:edit |
| conditions.ts | conditionTransition | admin:access |
| conditions.ts | saveConditionGroup | site:manage |
| content-translations.ts | saveContentTranslation | translations:edit |
| content-translations.ts | reviewContentTranslation | translations:edit |
| content-translations.ts | importContentTranslations | translations:edit |
| countries.ts | saveCountry | countries:manage |
| countries.ts | addCountry | countries:manage |
| countries.ts | saveAddressCountry | countries:manage |
| countries.ts | saveRegion | countries:manage |
| enquiry.ts | submitEnquiry | via limited |
| enquiry.ts | updateEnquiry | appointments:manage |
| enquiry.ts | deleteEnquiry | appointments:manage |
| family.ts | saveFamilyMember | patient |
| family.ts | removeFamilyMember | patient |
| guidance.ts | runGuidance | via limited |
| knowledge.ts | saveArticle | content:edit |
| knowledge.ts | articleTransition | content:edit |
| knowledge.ts | saveKnowledgeCategory | site:manage |
| knowledge.ts | restoreRevision | content:edit |
| language.ts | setLanguage | session-aware |
| language.ts | savePreferredLanguage | session-aware |
| library.ts | saveEntry | content:edit |
| library.ts | entryTransition | admin:access |
| marketing.ts | saveTemplate | marketing:manage |
| marketing.ts | templateAction | op===approve?marketing:approve:marketing:manage |
| marketing.ts | testTemplate | marketing:manage |
| marketing.ts | saveCampaign | marketing:manage |
| marketing.ts | campaignAction | marketing:manage |
| marketing.ts | suppressAddress | marketing:manage |
| marketing.ts | newsletterSignup | via limited |
| marketing.ts | unsubscribeAction | public |
| marketing.ts | confirmNewsletterAction | via limited |
| mobile.ts | requestMobileCode | patient |
| mobile.ts | confirmMobile | patient |
| notifications.ts | markNotificationRead | patient |
| notifications.ts | markAllNotificationsRead | patient |
| notifications.ts | saveNotificationPreferences | patient |
| notifications.ts | sendAnnouncement | notifications:manage |
| patient.ts | updateProfile | patient |
| patient.ts | requestOrderAction | patient |
| patient.ts | updateConsents | patient |
| patient.ts | saveAddress | patient |
| patient.ts | deleteAddress | patient |
| payments.ts | refundOrderAction | orders:manage |
| payments.ts | reconcileAction | orders:manage |
| payments.ts | reconcileAllAction | orders:manage |
| payments.ts | saveManualSettingsAction | clinic:manage |
| payments.ts | verifyManualPaymentAction | orders:manage |
| policies.ts | savePolicy | clinic:manage |
| practitioner.ts | saveMyProfile | practitioner |
| practitioner.ts | uploadMyDocument | practitioner |
| practitioner.ts | deleteMyDocument | practitioner |
| practitioner.ts | submitForVerification | practitioner |
| practitioner.ts | saveMyHours | practitioner |
| practitioner.ts | addMyLeave | practitioner |
| practitioner.ts | removeMyLeave | practitioner |
| practitioner.ts | saveMyLocation | practitioner |
| practitioner.ts | appointmentDecision | practitioner |
| practitioner.ts | saveVideoLink | practitioner |
| privacy.ts | submitPrivacyRequest | via limited |
| privacy.ts | requestCorrectionCase | patient |
| privacy.ts | requestDeletionCase | patient |
| privacy.ts | addCaseNoteAction | privacy:cases |
| privacy.ts | escalateCase | privacy:incidents |
| privacy.ts | createIncidentAction | privacy:incidents |
| privacy.ts | incidentEntryAction | privacy:incidents |
| privacy.ts | incidentClosureAction | privacy:incidents |
| private-enquiry.ts | submitPrivateEnquiry | via limited |
| private-enquiry.ts | memberPrivateAction | session-aware |
| private-enquiry.ts | staffPrivateAction | private:manage |
| private-enquiry.ts | practitionerPrivateAction | session-aware |
| private-enquiry.ts | privateStatusList | public |
| registry.ts | adminCreatePatient | patients:create |
| registry.ts | adminUpdatePatient | patients:create |
| registry.ts | recordIdentityCheck | patients:create |
| registry.ts | setPatientLogin | patients:manage |
| store.ts | quoteCart | via limited |
| store.ts | placeOrder | via limited |
| store.ts | confirmOnlinePayment | via limited |
| store.ts | uploadPaymentProof | via limited |
| store.ts | resumeStripePayment | via limited |
| store.ts | requestTrackOtp | via limited |
| store.ts | trackOrder | public |
| stories.ts | submitStory | via limited |
| stories.ts | confirmConsentEmail | public |
| stories.ts | withdrawByLink | via limited |
| stories.ts | resendConsentLink | via limited |
| stories.ts | withdrawMyConsent | patient |
| translations.ts | saveTranslationDraft | translations:edit |
| translations.ts | reviewTranslationDraft | translations:edit |
| translations.ts | markTranslationReviewed | translations:edit |
| translations.ts | importTranslations | translations:edit |
| translations.ts | setLanguageActive | languages:manage |
| urls.ts | changeAddress | entity===Product?products:manage:content:editAll |
| urls.ts | saveRedirect | urls:manage |
| urls.ts | toggleRedirect | urls:manage |
| users.ts | invitePatient | patients:create |
| users.ts | bulkInvitePatients | patients:create |
| users.ts | inviteAction | inv.kind===PATIENT?patients:create:staff:manage |
| users.ts | inviteStaff | staff:manage |
| users.ts | bulkInviteStaff | staff:manage |
| users.ts | updateStaff | staff:manage |
