import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { AppPage, ReportStatus } from '../types.ts';

export type Language = 'en' | 'si' | 'ta';

const STORAGE_KEY = 'civictrack_lang';

const MESSAGES = {
  // Navigation & Shared UI
  nav_home: { en: 'Home', si: 'මුල් පිටුව', ta: 'முகப்பு' },
  nav_track: { en: 'Track', si: 'පසු විපරම්', ta: 'கண்காணிக்க' },
  nav_about: { en: 'About', si: 'අප ගැන', ta: 'எங்களை பற்றி' },
  nav_contact: { en: 'Contact', si: 'සම්බන්ධ වන්න', ta: 'தொடர்பு' },
  nav_dashboard: { en: 'Dashboard', si: 'පුවරුව', ta: 'டாஷ்போர்டு' },
  nav_sign_in: { en: 'Sign In', si: 'පිවිසෙන්න', ta: 'உள்நுழைய' },
  nav_report_issue: { en: 'Report Issue', si: 'ගැටලුවක් දන්වන්න', ta: 'புகார் அளிக்க' },
  back_label: { en: 'Back', si: 'ආපසු', ta: 'பின்' },
  back_to: { en: 'to', si: '→', ta: '→' },
  forward_label: { en: 'Forward', si: 'ඉදිරියට', ta: 'முன்னோக்கி' },
  back_to_top: { en: 'Back to Top', si: 'ඉහළට යන්න', ta: 'மேலே செல்ல' },

  // Page labels
  page_home: { en: 'Home', si: 'මුල් පිටුව', ta: 'முகப்பு' },
  page_track: { en: 'Track Report', si: 'වාර්තාව සොයන්න', ta: 'புகாரைக் கண்காணிக்க' },
  page_about: { en: 'About', si: 'අප ගැන', ta: 'எங்களை பற்றி' },
  page_contact: { en: 'Contact', si: 'සම්බන්ධ වන්න', ta: 'தொடர்பு' },
  page_report: { en: 'Report Issue', si: 'ගැටලුවක් දන්වන්න', ta: 'புகார் அளிக்க' },
  page_login: { en: 'Sign In', si: 'පිවිසෙන්න', ta: 'உள்நுழைய' },
  page_register: { en: 'Register', si: 'ලියාපදිංචි වන්න', ta: 'பதிவு செய்ய' },
  page_user_dashboard: { en: 'Resident Dashboard', si: 'පුරවැසි පුවරුව', ta: 'குடியிருப்பாளர் பலகை' },
  page_officer_dashboard: { en: 'Officer Dashboard', si: 'නිලධාරී පුවරුව', ta: 'அதிகாரி பலகை' },
  page_admin_dashboard: { en: 'Admin Dashboard', si: 'පරිපාලක පුවරුව', ta: 'நிர்வாக பலகை' },
  page_xampp_guide: { en: 'XAMPP Setup Guide', si: 'XAMPP මාර්ගෝපදේශය', ta: 'XAMPP வழிகாட்டி' },

  // Status labels
  status_submitted: { en: 'Submitted', si: 'ලැබී ඇත', ta: 'சமர்ப்பிக்கப்பட்டது' },
  status_in_progress: { en: 'In Progress', si: 'ක්‍රියාත්මකයි', ta: 'செயல்பாட்டில்' },
  status_resolved: { en: 'Resolved', si: 'විසඳා ඇත', ta: 'தீர்க்கப்பட்டது' },
  status_rejected: { en: 'Rejected', si: 'ප්‍රතික්ෂේප කළා', ta: 'நிராகரிக்கப்பட்டது' },

  // Footer
  footer_desc: {
    en: "Sri Lanka's Public Issue Reporting & Tracking Platform uniting residents, municipal teams, and field officers for transparent community care.",
    si: 'ශ්‍රී ලංකාවේ පුරවැසියන්, නගර සභා කණ්ඩායම් සහ ක්ෂේත්‍ර නිලධාරීන් සම්බන්ධ කරන විනිවිදභාවයෙන් යුත් පොදු ගැටලු වාර්තාකරණ පද්ධතියයි.',
    ta: 'இலங்கை குடியிருப்பாளர்கள், நகராட்சி குழுக்கள் மற்றும் கள அதிகாரிகளை இணைக்கும் வெளிப்படையான பொது பிரச்சினை புகார் தளம்.',
  },
  footer_public_services: { en: 'Public Services', si: 'පොදු සේවාවන්', ta: 'பொது சேவைகள்' },
  footer_portal_resources: { en: 'Portal & Resources', si: 'ද්වාරය සහ සම්පත්', ta: 'தளம் மற்றும் வளங்கள்' },
  footer_ops_desk: { en: 'Municipal Operations Desk', si: 'නාගරික මෙහෙයුම් අංශය', ta: 'நகராட்சி செயல்பாட்டு பிரிவு' },
  footer_24h: { en: '24-hour online submission', si: 'පැය 24 පුරා මාර්ගගත සේවාව', ta: '24 மணி நேர ஆன்லைன் சேவை' },
  footer_signin_roles: {
    en: 'Resident, Officer & Admin Sign In',
    si: 'පුරවැසි, නිලධාරී සහ පරිපාලක පිවිසුම',
    ta: 'குடியிருப்பாளர், அதிகாரி & நிர்வாக உள்நுழைவு',
  },
  footer_create_account: {
    en: 'Create Resident Account',
    si: 'පුරවැසි ගිණුමක් සාදන්න',
    ta: 'குடியிருப்பாளர் கணக்கு உருவாக்க',
  },
  footer_xampp_guide: {
    en: 'PHP / MySQL & XAMPP Setup Guide',
    si: 'PHP / MySQL සහ XAMPP මාර්ගෝපදේශය',
    ta: 'PHP / MySQL & XAMPP வழிகாட்டி',
  },
  footer_rights: { en: 'All rights reserved.', si: 'සියලුම හිමිකම් ඇවිරිණි.', ta: 'அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.' },
  footer_report_btn: { en: 'Report an Issue', si: 'ගැටලුවක් දන්වන්න', ta: 'புகார் அளிக்க' },
  footer_track_btn: { en: 'Track Your Report', si: 'වාර්තාව සොයන්න', ta: 'புகாரைக் கண்காணிக்க' },
  footer_contact_desk: { en: 'Contact Desk', si: 'සම්බන්ධ වන්න', ta: 'தொடர்பு பிரிவு' },
  footer_system_name: {
    en: 'CivicTrack Public Issue Reporting System.',
    si: 'CivicTrack පොදු ගැටලු වාර්තාකරණ පද්ධතිය.',
    ta: 'CivicTrack பொது பிரச்சினை புகார் அமைப்பு.',
  },
  footer_share_heading: {
    en: 'Share & Open via Social Apps',
    si: 'Social Apps හරහා බෙදාගන්න සහ බලන්න',
    ta: 'சமூக செயலிகள் மூலம் பகிர்ந்து பார்க்கவும்',
  },
  footer_copy_link: { en: 'Copy Link', si: 'ලින්ක් එක පිටපත් කරන්න', ta: 'இணைப்பை நகலெடு' },
  footer_link_copied: { en: 'Copied!', si: 'පිටපත් කළා!', ta: 'நகலெடுக்கப்பட்டது!' },
  footer_share_text: {
    en: 'Report & track public issues easily on CivicTrack:',
    si: 'CivicTrack හරහා පොදු ගැටලු පහසුවෙන් වාර්තා කර නිරීක්ෂණය කරන්න:',
    ta: 'CivicTrack மூலம் பொதுப் பிரச்சினைகளை எளிதாகப் புகாரளித்து கண்காணிக்கவும்:',
  },

  // Home Page
  hero_title: {
    en: 'Report Public Issues. Make Your Community Better.',
    si: 'පොදු ගැටලු දන්වන්න. ඔබේ ප්‍රදේශය තවත් දියුණු කරන්න.',
    ta: 'பொது பிரச்சினைகளை புகாரளிக்கவும். உங்கள் சமூகத்தை மேம்படுத்தவும்.',
  },
  hero_subtitle: {
    en: 'CivicTrack connects residents directly with local authority departments. Submit infrastructure issues with photos, receive a unique tracking reference, and follow every field update through resolution.',
    si: 'CivicTrack පුරවැසියන්ව පළාත් පාලන ආයතන සමඟ සෘජුවම සම්බන්ධ කරයි. ඡායාරූප සමඟ ගැටලු ඉදිරිපත් කර, විශේෂ යොමු අංකයක් ලබාගෙන, විසඳුම ලැබෙන තුරු සෑම යාවත්කාලීනයක්ම නිරීක්ෂණය කරන්න.',
    ta: 'CivicTrack குடியிருப்பாளர்களை உள்ளூராட்சி துறைகளுடன் நேரடியாக இணைக்கிறது. புகைப்படங்களுடன் புகார்களைச் சமர்ப்பித்து, தனிப்பட்ட குறிப்பு எண்ணைப் பெற்று, தீர்வு கிடைக்கும் வரை ஒவ்வொரு புதுப்பிப்பையும் கண்காணிக்கவும்.',
  },
  hero_division: {
    en: 'Public Works & Civic Services Division',
    si: 'පොදු වැඩ සහ නාගරික සේවා අංශය',
    ta: 'பொதுப் பணிகள் மற்றும் நகராட்சி சேவைப் பிரிவு',
  },
  hero_ref_prefix: { en: 'Ref prefix', si: 'යොමු අංකය', ta: 'குறிப்பு எண்' },
  hero_circle_caption: {
    en: 'Together for a Cleaner Sri Lanka',
    si: 'පිරිසිදු ශ්‍රී ලංකාවක් සඳහා එක්වෙමු',
    ta: 'தூய்மையான இலங்கைக்காக ஒன்றிணைவோம்',
  },
  stat_total: { en: 'Total Reports', si: 'මුළු වාර්තා', ta: 'மொத்த புகார்கள்' },
  stat_resolved: { en: 'Resolved Cases', si: 'විසඳූ ගැටලු', ta: 'தீர்க்கப்பட்டவை' },
  stat_pending: { en: 'Active / Pending', si: 'ක්‍රියාත්මක / පොරොත්තු', ta: 'செயல்பாட்டில் உள்ளவை' },
  stat_completion: { en: 'Completion Rate', si: 'සම්පූර්ණ වීමේ අනුපාතය', ta: 'முடிவு விகிதம்' },
  quick_lookup_title: { en: 'Instant Case Lookup', si: 'ක්ෂණික වාර්තා සෙවුම', ta: 'உடனடி புகார் தேடல்' },
  quick_track_btn: { en: 'Track', si: 'සොයන්න', ta: 'தேடுக' },
  quick_demo: { en: 'Quick demo:', si: 'නිදසුන්:', ta: 'மாதிரி:' },

  home_cat_title: {
    en: 'Explore Civic Service Categories',
    si: 'නාගරික සේවා වර්ගීකරණ බලන්න',
    ta: 'நகராட்சி சேவை வகைகளைப் பார்க்கவும்',
  },
  home_cat_subtitle: {
    en: 'Report road, lighting, drainage, sanitation, or utility issues directly to the responsible municipal department.',
    si: 'මාර්ග, වීදි ලාම්පු, කාණු, කසළ කළමනාකරණය හෝ ජල ගැටලු අදාළ අංශයට සෘජුවම වාර්තා කරන්න.',
    ta: 'சாலை, தெருவிளக்கு, வடிகால், கழிவு அல்லது நீர் பிரச்சினைகளை நேரடியாக சம்பந்தப்பட்ட துறைக்கு புகாரளிக்கவும்.',
  },
  home_submit_new: { en: 'Submit a new issue', si: 'නව ගැටලුවක් දන්වන්න', ta: 'புதிய புகார் அளிக்க' },
  home_reports_logged: { en: 'reports logged', si: 'වාර්තා ලැබී ඇත', ta: 'புகார்கள் பதிவு' },
  home_cases: { en: 'cases', si: 'වාර්තා', ta: 'புகார்கள்' },
  home_file_report: { en: 'File a report', si: 'වාර්තා කරන්න', ta: 'புகார் அளிக்க' },

  home_steps_title: {
    en: 'Transparent Civic Accountability in Three Steps',
    si: 'පියවර තුනකින් විනිවිද පෙනෙන නාගරික සේවාව',
    ta: 'மூன்று படிகளில் வெளிப்படையான நகராட்சி சேவை',
  },
  home_steps_subtitle: {
    en: 'Every issue moves through a verified digital chain uniting residents, municipal administrators, and field inspection officers — eliminating lost complaints and unclear status updates.',
    si: 'සෑම ගැටලුවක්ම පුරවැසියන්, පරිපාලකයින් සහ ක්ෂේත්‍ර නිලධාරීන් සම්බන්ධ කරන ආරක්ෂිත ඩිජිටල් ක්‍රියාවලියක් ඔස්සේ විසඳනු ලැබේ.',
    ta: 'ஒவ்வொரு புகாரும் குடியிருப்பாளர்கள், நிர்வாகிகள் மற்றும் கள அதிகாரிகளை இணைக்கும் டிஜிட்டல் செயல்முறை மூலம் கண்காணிக்கப்படுகிறது.',
  },
  step1_kicker: { en: 'Resident Intake', si: 'පුරවැසි ඉදිරිපත් කිරීම', ta: 'குடியிருப்பாளர் பதிவு' },
  step1_title: {
    en: 'Report issue with location & evidence',
    si: 'ස්ථානය සහ ඡායාරූප සමඟ දන්වන්න',
    ta: 'இடம் மற்றும் புகைப்படத்துடன் புகாரளிக்கவும்',
  },
  step1_desc: {
    en: 'Submit title, district, landmark, and an optional site photo. CivicTrack issues a unique reference number immediately.',
    si: 'මාතෘකාව, දිස්ත්‍රික්කය, ස්ථානය සහ ඡායාරූපයක් එක් කරන්න. ඔබට ක්ෂණිකව විශේෂ යොමු අංකයක් ලැබේ.',
    ta: 'தலைப்பு, மாவட்டம், அடையாளம் மற்றும் புகைப்படத்தைச் சேர்க்கவும். உடனடியாக தனிப்பட்ட குறிப்பு எண் வழங்கப்படும்.',
  },
  step2_kicker: {
    en: 'Admin Dispatch & Officer Review',
    si: 'නිලධාරී පැවරීම සහ පරීක්ෂාව',
    ta: 'அதிகாரி நியமனம் மற்றும் ஆய்வு',
  },
  step2_title: {
    en: 'Assigned to the responsible field officer',
    si: 'අදාළ ක්ෂේත්‍ර නිලධාරියාට පැවරීම',
    ta: 'சம்பந்தப்பட்ட கள அதிகாரிக்கு ஒப்படைக்கப்படும்',
  },
  step2_desc: {
    en: 'Administrators filter incoming queues and assign each case to an authorized departmental officer for on-site assessment.',
    si: 'පරිපාලකයින් විසින් එන වාර්තා පරීක්ෂා කර ස්ථානීය පරීක්ෂාව සඳහා බලයලත් නිලධාරියෙකුට පවරනු ලැබේ.',
    ta: 'நிர்வாகிகள் புகார்களை ஆய்வு செய்து களப் பரிசோதனைக்காக உரிய துறை அதிகாரிக்கு நியமிப்பார்கள்.',
  },
  step3_kicker: { en: 'Verified Resolution', si: 'තහවුරු කළ විසඳුම', ta: 'உறுதிப்படுத்தப்பட்ட தீர்வு' },
  step3_title: {
    en: 'Public tracking timeline & remarks',
    si: 'පොදු නිරීක්ෂණ කාලරේඛාව සහ සටහන්',
    ta: 'பொது கண்காணிப்பு காலவரிசை & குறிப்புகள்',
  },
  step3_desc: {
    en: 'Every status transition and officer remark is logged permanently with timestamps so anyone can verify completion progress.',
    si: 'සෑම තත්ත්ව වෙනසක්ම සහ නිලධාරී සටහනක්ම වේලාව සමඟ ස්ථිරව සටහන් වන නිසා ඕනෑම අයෙකුට ප්‍රගතිය බලාගත හැක.',
    ta: 'ஒவ்வொரு நிலை மாற்றமும் அதிகாரி குறிப்பும் நேரத்துடன் பதிவு செய்யப்படுவதால் அனைவரும் முன்னேற்றத்தை சரிபார்க்கலாம்.',
  },

  home_activity_title: {
    en: 'Latest Public Issue Activity',
    si: 'නවතම පොදු ගැටලු ක්‍රියාකාරකම්',
    ta: 'சமீபத்திய பொது புகார் செயல்பாடுகள்',
  },
  home_activity_subtitle: {
    en: 'Real-time feed of newly submitted reports and active municipal repairs.',
    si: 'අලුතින් ලැබුණු වාර්තා සහ ක්‍රියාත්මක අලුත්වැඩියා කටයුතු පිළිබඳ සජීවී තොරතුරු.',
    ta: 'புதிதாக சமர்ப்பிக்கப்பட்ட புகார்கள் மற்றும் நடந்துவரும் நகராட்சி பணிகளின் நேரடி தகவல்.',
  },
  home_open_tracker: { en: 'Open full tracker', si: 'සම්පූර්ණ සෙවුමට යන්න', ta: 'முழு கண்காணிப்பாளரைத் திற' },
  home_featured_case: { en: 'Featured Case', si: 'ප්‍රමුඛ වාර්තාව', ta: 'முக்கிய புகார்' },
  home_latest_officer_note: { en: 'Latest officer note:', si: 'නිලධාරී සටහන:', ta: 'சமீபத்திய அதிகாரி குறிப்பு:' },
  home_updated: { en: 'Updated', si: 'යාවත්කාලීන කළේ', ta: 'புதுப்பிக்கப்பட்டது' },
  home_inspect_timeline: { en: 'Inspect full timeline', si: 'කාලරේඛාව බලන්න', ta: 'முழு காலவரிசையைப் பார்க்க' },
  home_no_reports: {
    en: 'No public reports have been logged yet.',
    si: 'තවමත් පොදු වාර්තා ලැබී නැත.',
    ta: 'இன்னும் பொது புகார்கள் எதுவும் பதிவு செய்யப்படவில்லை.',
  },
  home_cta_kicker: {
    en: 'CivicTrack Public Service Platform',
    si: 'CivicTrack පොදු සේවා වේදිකාව',
    ta: 'CivicTrack பொது சேவை தளம்',
  },
  home_cta_title: {
    en: 'Spotted a public issue in your neighborhood?',
    si: 'ඔබේ ප්‍රදේශයේ පොදු ගැටලුවක් දුටුවාද?',
    ta: 'உங்கள் பகுதியில் பொது பிரச்சினையைக் கண்டீர்களா?',
  },
  home_cta_desc: {
    en: 'Submit a report in under two minutes with a photo and location pin, or check the status of any existing municipal case.',
    si: 'විනාඩි දෙකකට අඩු කාලයකින් ඡායාරූපයක් සහ ස්ථානය සමඟ වාර්තාවක් යවන්න, හෝ පවතින වාර්තාවක තත්ත්වය පරීක්ෂා කරන්න.',
    ta: 'இரண்டு நிமிடங்களுக்குள் புகைப்படம் மற்றும் இடத்துடன் புகார் அளிக்கவும் அல்லது ஏற்கனவே உள்ள புகாரின் நிலையைச் சரிபார்க்கவும்.',
  },
  home_learn_how: { en: 'Learn How It Works', si: 'ක්‍රියාත්මක වන අයුරු', ta: 'செயல்படும் விதம்' },

  // Track Page
  track_title: { en: 'Track Your Report', si: 'ඔබේ වාර්තාව සොයන්න', ta: 'உங்கள் புகாரைக் கண்காணிக்கவும்' },
  track_subtitle: {
    en: 'Enter your unique reference number to follow live progress, officer remarks, official replies, and the complete timestamped timeline.',
    si: 'සජීවී ප්‍රගතිය, නිලධාරී සටහන්, නිල පිළිතුරු සහ සම්පූර්ණ කාලරේඛාව බැලීමට ඔබේ යොමු අංකය ඇතුළත් කරන්න.',
    ta: 'நேரடி முன்னேற்றம், அதிகாரி குறிப்புகள், அதிகாரப்பூர்வ பதில்கள் மற்றும் காலவரிசையைப் பார்க்க உங்கள் குறிப்பு எண்ணை உள்ளிடவும்.',
  },
  track_searching: { en: 'Searching...', si: 'සොයමින්...', ta: 'தேடுகிறது...' },
  track_button: { en: 'Track Report', si: 'වාර්තාව සොයන්න', ta: 'புகாரைத் தேடு' },
  track_quick_label: { en: 'Quick sample lookup:', si: 'නිදසුන් යොමු අංක:', ta: 'மாதிரி குறிப்பு எண்கள்:' },
  track_step_submitted_sub: { en: 'Case logged & queued', si: 'වාර්තාව ලැබී ඇත', ta: 'புகார் பதிவு செய்யப்பட்டது' },
  track_step_progress_sub: { en: 'Officer assigned & active', si: 'නිලධාරී පරීක්ෂාවේ පවතී', ta: 'அதிகாரி நியமிக்கப்பட்டுள்ளார்' },
  track_step_resolved_sub: { en: 'Completed & verified', si: 'වැඩ අවසන් කර තහවුරු කළා', ta: 'முடிந்து உறுதிப்படுத்தப்பட்டது' },
  track_issue_desc: { en: 'Issue Description', si: 'ගැටලුවේ විස්තරය', ta: 'புகார் விவரம்' },
  track_evidence_photo: { en: 'Submitted Evidence Photograph', si: 'ඉදිරිපත් කළ ඡායාරූපය', ta: 'சமர்ப்பிக்கப்பட்ட புகைப்படம்' },
  track_officer_remarks: { en: 'Officer Remarks', si: 'නිලධාරී සටහන්', ta: 'அதிகாரி குறிப்புகள்' },
  track_no_remarks: {
    en: 'No field officer remarks have been posted yet. Your report is queued for review.',
    si: 'තවමත් නිලධාරී සටහනක් පළ කර නැත. ඔබේ වාර්තාව පරීක්ෂාව සඳහා පෝලිමේ පවතී.',
    ta: 'கள அதிகாரி குறிப்புகள் எதுவும் இன்னும் பதிவிடப்படவில்லை. உங்கள் புகார் ஆய்வில் உள்ளது.',
  },
  track_history_title: { en: 'Status Update History', si: 'තත්ත්ව යාවත්කාලීන ඉතිහාසය', ta: 'நிலை புதுப்பிப்பு வரலாறு' },
  track_updated_by: { en: 'Updated by', si: 'යාවත්කාලීන කළේ', ta: 'புதுப்பித்தவர்' },
  track_submitted_on: { en: 'Submitted', si: 'ඉදිරිපත් කළේ', ta: 'சமர்ப்பிக்கப்பட்டது' },
  track_sample_heading_empty: {
    en: 'Try Tracking a Sample Report',
    si: 'නිදසුන් වාර්තාවක් පරීක්ෂා කර බලන්න',
    ta: 'மாதிரி புகாரைக் கண்காணித்துப் பாருங்கள்',
  },
  track_sample_heading_more: {
    en: 'Explore Other Live Sample Cases',
    si: 'වෙනත් නිදසුන් වාර්තා බලන්න',
    ta: 'மற்ற மாதிரி புகார்களைப் பார்க்கவும்',
  },
  track_sample_hint: {
    en: 'Click any card to load live tracking details',
    si: 'තොරතුරු බැලීමට ඕනෑම කාඩ්පතක් මත ක්ලික් කරන්න',
    ta: 'விவரங்களைப் பார்க்க எந்த அட்டையையும் கிளிக் செய்யவும்',
  },
  track_load_timeline: { en: 'Load tracking timeline', si: 'කාලරේඛාව බලන්න', ta: 'காலவரிசையைப் பார்க்க' },
  track_rejected_prefix: { en: 'Case Closed (Rejected):', si: 'වසා දැමූ වාර්තාව (ප්‍රතික්ෂේප කළා):', ta: 'முடிக்கப்பட்டது (நிராகரிக்கப்பட்டது):' },
  track_rejected_desc: {
    en: 'Please review the official officer remarks below for full details.',
    si: 'වැඩි විස්තර සඳහා පහත නිලධාරී සටහන් බලන්න.',
    ta: 'முழு விவரங்களுக்கு கீழேயுள்ள அதிகாரி குறிப்புகளைப் பார்க்கவும்.',
  },

  // About Page
  about_kicker: { en: 'About CivicTrack', si: 'CivicTrack පිළිබඳව', ta: 'CivicTrack பற்றி' },
  about_title: {
    en: 'Direct, Accountable Communication Between Residents and Local Authorities',
    si: 'පුරවැසියන් සහ පළාත් පාලන ආයතන අතර සෘජු, වගකීම්සහගත සම්බන්ධතාවය',
    ta: 'குடியிருப்பாளர்களுக்கும் உள்ளூராட்சிக்கும் இடையே நேரடி, பொறுப்பான தொடர்பு',
  },
  about_body: {
    en: 'CivicTrack replaces scattered phone calls and paper complaint registers with a single transparent public-service portal. Residents report issues with precise locations and supporting photographs; administrators assign cases to field officers; and every status update is recorded in a timestamped history anyone can verify with a reference code.',
    si: 'CivicTrack විසින් දුරකථන ඇමතුම් සහ කඩදාසි පැමිණිලි පොත් වෙනුවට තනි විනිවිදභාවයෙන් යුත් ඩිජිටල් සේවා ද්වාරයක් ලබා දෙයි. පුරවැසියන්ට නිවැරදි ස්ථානය සහ ඡායාරූප සමඟ ගැටලු දැන්විය හැකි අතර සෑම යාවත්කාලීනයක්ම යොමු අංකයකින් සත්‍යාපනය කළ හැක.',
    ta: 'CivicTrack சிதறிய தொலைபேசி அழைப்புகள் மற்றும் காகித புகார் பதிவேடுகளுக்குப் பதிலாக வெளிப்படையான பொது சேவை தளத்தை வழங்குகிறது. புகைப்படங்களுடன் புகார்களைப் பதிவு செய்து, குறிப்பு எண்ணின் மூலம் முன்னேற்றத்தை எவரும் சரிபார்க்கலாம்.',
  },
  about_contact_btn: { en: 'Contact Our Desk', si: 'අප හා සම්බන්ධ වන්න', ta: 'எங்களைத் தொடர்பு கொள்ள' },
  about_role_residents: { en: 'Residents', si: 'පුරවැසියන්', ta: 'குடியிருப்பாளர்கள்' },
  about_role_residents_desc: {
    en: 'Submit road hazards, streetlight outages, water leaks, and sanitation requests online in under two minutes. Monitor every report from a personal dashboard without repeating follow-up calls.',
    si: 'මාර්ග හානි, වීදි ලාම්පු දෝෂ, ජල කාන්දු සහ කසළ ගැටලු විනාඩි දෙකකින් දන්වන්න. ඔබේ පෞද්ගලික පුවරුවෙන් සෑම වාර්තාවක්ම පහසුවෙන් නිරීක්ෂණය කරන්න.',
    ta: 'சாலை பாதிப்புகள், தெருவிளக்கு பழுதுகள், நீர் கசிவுகள் மற்றும் தூய்மைப் புகார்களை இரண்டு நிமிடங்களில் பதிவு செய்து தனிப்பட்ட பலகையில் கண்காணிக்கவும்.',
  },
  about_role_officers: { en: 'Field Officers', si: 'ක්ෂේත්‍ර නිලධාරීන්', ta: 'கள அதிகாரிகள்' },
  about_role_officers_desc: {
    en: 'Access only assigned departmental cases, inspect attached site photos, post clear field remarks, and transition statuses transparently as repairs move toward completion.',
    si: 'තමන්ට පැවරූ වාර්තා පමණක් පරීක්ෂා කර, ඡායාරූප බලා, පැහැදිලි නිලධාරී සටහන් සහ පිළිතුරු යවා අලුත්වැඩියා ප්‍රගතිය යාවත්කාලීන කරන්න.',
    ta: 'ஒதுக்கப்பட்ட வழக்குகளை மட்டுமே அணுகி, புகைப்படங்களைப் பார்த்து, தெளிவான குறிப்புகள் மற்றும் பதில்களைப் பதிவிட்டு நிலையைப் புதுப்பிக்கவும்.',
  },
  about_role_admins: { en: 'Municipal Administrators', si: 'නාගරික පරිපාලකයින්', ta: 'நகராட்சி நிர்வாகிகள்' },
  about_role_admins_desc: {
    en: 'Review city-wide analytics, filter reports by category, status, or date, dispatch work to officers, manage service categories, and oversee resident inquiries from one console.',
    si: 'නගරයේ සමස්ත දත්ත විශ්ලේෂණය කර, වාර්තා පෙරා බලා, නිලධාරීන්ට පවරා, සේවා වර්ගීකරණ සහ පුරවැසි පණිවිඩ එකම පුවරුවකින් කළමනාකරණය කරන්න.',
    ta: 'நகர அளவிலான பகுப்பாய்வுகளைப் பார்த்து, புகார்களை வடிகட்டி, அதிகாரிகளுக்கு ஒப்படைத்து, அனைத்து சேவைகளையும் ஒரே இடத்தில் நிர்வகிக்கவும்.',
  },
  about_targets_title: {
    en: 'Standard Service Response Targets',
    si: 'සේවා ප්‍රතිචාර ඉලක්ක කාල සීමාවන්',
    ta: 'சேவை பதில் இலக்கு கால அளவுகள்',
  },
  about_targets_subtitle: {
    en: 'Expected turnaround benchmarks across core municipal departments once a report is received.',
    si: 'වාර්තාවක් ලැබුණු පසු ප්‍රධාන නාගරික අංශවලින් අපේක්ෂිත ප්‍රතිචාර කාල සීමාවන්.',
    ta: 'புகார் கிடைத்த பிறகு முக்கிய நகராட்சி துறைகளுக்கான எதிர்பார்க்கப்படும் பதில் கால அளவுகள்.',
  },
  about_col_category: { en: 'Category', si: 'වර්ගය', ta: 'வகை' },
  about_col_ack: { en: 'Initial Acknowledgment', si: 'මූලික ප්‍රතිචාරය', ta: 'ஆரம்ப ஒப்புதல்' },
  about_col_inspection: { en: 'Target Field Inspection', si: 'ක්ෂේත්‍ර පරීක්ෂණ ඉලක්කය', ta: 'கள ஆய்வு இலக்கு' },
  about_col_priority: { en: 'Response Priority', si: 'ප්‍රමුඛතාවය', ta: 'முன்னுரிமை' },
  about_hero_caption: {
    en: 'Serving Communities Across Sri Lanka',
    si: 'ශ්‍රී ලංකාව පුරා ප්‍රජාවන් වෙනුවෙන්',
    ta: 'இலங்கை முழுவதும் சமூகங்களுக்கு சேவை',
  },
  about_promise_1_value: { en: '24 / 7', si: '24 / 7', ta: '24 / 7' },
  about_promise_1_label: {
    en: 'Online issue submission & lookup',
    si: 'මාර්ගගත වාර්තාකරණය සහ සෙවුම',
    ta: 'ஆன்லைன் புகார் & கண்காணிப்பு',
  },
  about_promise_2_value: { en: '3 Languages', si: 'භාෂා 3 කින්', ta: '3 மொழிகள்' },
  about_promise_2_label: {
    en: 'English, සිංහල & தமிழ் support',
    si: 'ඉංග්‍රීසි, සිංහල සහ දෙමළ සේවාව',
    ta: 'ஆங்கிலம், சிங்களம் & தமிழ் ஆதரவு',
  },
  about_promise_3_value: { en: '100%', si: '100%', ta: '100%' },
  about_promise_3_label: {
    en: 'Timestamped public audit trail',
    si: 'වේලාව සටහන් වූ විනිවිදභාවය',
    ta: 'நேர முத்திரை பதித்த வெளிப்படைத்தன்மை',
  },
  about_roles_kicker: { en: 'One Connected Platform', si: 'එකම සම්බන්ධිත වේදිකාවක්', ta: 'ஒரே இணைந்த தளம்' },
  about_roles_heading: {
    en: 'How CivicTrack Connects Everyone',
    si: 'CivicTrack සියලු දෙනා සම්බන්ධ කරන ආකාරය',
    ta: 'CivicTrack அனைவரையும் இணைக்கும் விதம்',
  },
  about_roles_subtitle: {
    en: 'Choose a role to see how residents, field engineers, and municipal administrators collaborate on every case.',
    si: 'පුරවැසියන්, ක්ෂේත්‍ර නිලධාරීන් සහ පරිපාලකයින් එක්ව කටයුතු කරන ආකාරය බැලීමට භූමිකාවක් තෝරන්න.',
    ta: 'குடியிருப்பாளர்கள், கள அதிகாரிகள் மற்றும் நிர்வாகிகள் இணைந்து செயல்படுவதைக் காண ஒரு பங்கைத் தேர்ந்தெடுக்கவும்.',
  },
  about_role_res_point1: {
    en: 'Submit reports with district, landmark, and site photos',
    si: 'දිස්ත්‍රික්කය, ස්ථානය සහ ඡායාරූප සමඟ වාර්තා යවන්න',
    ta: 'மாவட்டம், அடையாளம் மற்றும் புகைப்படத்துடன் புகாரளிக்கவும்',
  },
  about_role_res_point2: {
    en: 'Receive a unique tracking reference immediately',
    si: 'ක්ෂණිකව විශේෂ යොමු අංකයක් ලබාගන්න',
    ta: 'உடனடியாக தனிப்பட்ட குறிப்பு எண்ணைப் பெறவும்',
  },
  about_role_res_point3: {
    en: 'Exchange direct replies with assigned officers',
    si: 'පැවරූ නිලධාරීන් සමඟ සෘජුවම පණිවිඩ හුවමාරු කරන්න',
    ta: 'நியமிக்கப்பட்ட அதிகாரிகளுடன் நேரடியாகப் பதிலளிக்கவும்',
  },
  about_role_off_point1: {
    en: 'Focused queue showing only assigned cases',
    si: 'තමන්ට පැවරූ වාර්තා පමණක් පෙන්වන පැහැදිලි පෝලිම',
    ta: 'ஒதுக்கப்பட்ட வழக்குகளை மட்டும் காட்டும் பணிப் பட்டியல்',
  },
  about_role_off_point2: {
    en: 'Review evidence photos before site visits',
    si: 'ස්ථානයට යෑමට පෙර ඡායාරූප පරීක්ෂා කිරීමේ පහසුව',
    ta: 'களப் பயணத்திற்கு முன் புகைப்படங்களை ஆய்வு செய்தல்',
  },
  about_role_off_point3: {
    en: 'Post timestamped inspection remarks and updates',
    si: 'පරීක්ෂණ සටහන් සහ තත්ත්ව යාවත්කාලීන සටහන් කිරීම',
    ta: 'ஆய்வுக் குறிப்புகள் மற்றும் புதுப்பிப்புகளைப் பதிவிடுதல்',
  },
  about_role_adm_point1: {
    en: 'Live status and category analytics across districts',
    si: 'දිස්ත්‍රික්ක පුරා සජීවී වාර්තා සහ දත්ත විශ්ලේෂණය',
    ta: 'மாவட்டங்கள் முழுவதும் நேரடி புகார் பகுப்பாய்வு',
  },
  about_role_adm_point2: {
    en: 'Dispatch incoming issues to departmental officers',
    si: 'ලැබෙන ගැටලු අදාළ අංශයේ නිලධාරීන්ට පැවරීම',
    ta: 'வரும் புகார்களை சம்பந்தப்பட்ட துறை அதிகாரிகளுக்கு ஒதுக்குதல்',
  },
  about_role_adm_point3: {
    en: 'Manage service categories, accounts, and inquiries',
    si: 'සේවා වර්ගීකරණ, ගිණුම් සහ විමසීම් කළමනාකරණය',
    ta: 'சேவை வகைகள், கணக்குகள் மற்றும் விசாரணைகளை நிர்வகித்தல்',
  },
  about_mission_kicker: { en: 'Our Principles', si: 'අපේ ප්‍රතිපත්ති', ta: 'எமது கொள்கைகள்' },
  about_mission_title: {
    en: 'Built for Trust, Clarity & Everyday Civic Action',
    si: 'විශ්වාසය, පැහැදිලිබව සහ දෛනික පොදු සේවාව වෙනුවෙන්',
    ta: 'நம்பிக்கை, தெளிவு மற்றும் தினசரி பொது சேவைக்காக',
  },
  about_mission_body: {
    en: 'Public infrastructure improves faster when citizens and municipal teams share the same verified facts. Every feature inside CivicTrack is designed around accountability, ease of access, and clear documentation.',
    si: 'පුරවැසියන් සහ නාගරික කණ්ඩායම් එකම තහවුරු කළ තොරතුරු බෙදාගන්නා විට පොදු යටිතල පහසුකම් වේගයෙන් දියුණු වේ. CivicTrack හි සෑම පහසුකමක්ම වගවීම සහ පහසු භාවිතය මත ගොඩනගා ඇත.',
    ta: 'குடியிருப்பாளர்களும் நகராட்சி குழுக்களும் ஒரே உறுதிப்படுத்தப்பட்ட தகவல்களைப் பகிரும்போது பொது உள்கட்டமைப்பு வேகமாக மேம்படுகிறது.',
  },
  about_p1_title: { en: 'Full Transparency', si: 'පූර්ණ විනිවිදභාවය', ta: 'முழு வெளிப்படைத்தன்மை' },
  about_p1_desc: {
    en: 'Every status change stays permanently visible on the public tracking timeline.',
    si: 'සෑම තත්ත්ව වෙනසක්ම පොදු කාලරේඛාවේ ස්ථිරව දිස්වේ.',
    ta: 'ஒவ்வொரு நிலை மாற்றமும் பொது காலவரிசையில் நிரந்தரமாகத் தெரியும்.',
  },
  about_p2_title: { en: 'Faster Routing', si: 'වේගවත් යොමු කිරීම', ta: 'விரைவான வழித்தடம்' },
  about_p2_desc: {
    en: 'Category-based intake sends water, road, power, and waste reports straight to the right team.',
    si: 'වර්ගය අනුව ජල, මාර්ග, විදුලි සහ කසළ වාර්තා නිවැරදි අංශයට සෘජුව යොමු වේ.',
    ta: 'வகை வாரியாக நீர், சாலை, விளக்கு மற்றும் குப்பை புகார்கள் சரியான குழுவுக்குச் செல்கின்றன.',
  },
  about_p3_title: { en: 'Evidence First', si: 'ඡායාරූප සාක්ෂි සමඟ', ta: 'ஆதார அடிப்படை' },
  about_p3_desc: {
    en: 'Attached photographs help field officers diagnose repairs accurately before arriving.',
    si: 'එක් කළ ඡායාරූප නිසා නිලධාරීන්ට පැමිණීමට පෙර ගැටලුව නිවැරදිව හඳුනාගත හැක.',
    ta: 'இணைக்கப்பட்ட புகைப்படங்கள் அதிகாரிகள் விரைவாகச் சிக்கலை அறிய உதவுகின்றன.',
  },
  about_p4_title: { en: 'Accessible to All', si: 'සැමට පහසු ප්‍රවේශය', ta: 'அனைவருக்கும் அணுகல்' },
  about_p4_desc: {
    en: 'Full trilingual interface ensures every community member can report in their preferred language.',
    si: 'සම්පූර්ණ ත්‍රෛභාෂික පද්ධතිය නිසා සැමට තම කැමති භාෂාවෙන් වාර්තා කළ හැක.',
    ta: 'மும்மொழி இடைமுகம் அனைவரும் விரும்பிய மொழியில் புகாரளிக்க உதவுகிறது.',
  },
  about_sla_urgent: { en: 'Urgent', si: 'හදිසි', ta: 'அவசரம்' },
  about_sla_high: { en: 'High', si: 'ඉහළ', ta: 'உயர்' },
  about_sla_scheduled: { en: 'Scheduled', si: 'නියමිත', ta: 'திட்டமிட்ட' },
  about_sla_standard: { en: 'Standard', si: 'සාමාන්‍ය', ta: 'வழக்கமான' },
  about_t_4h: { en: 'Within 4 hours', si: 'පැය 4 ක් ඇතුළත', ta: '4 மணி நேரத்திற்குள்' },
  about_t_8h: { en: 'Within 8 hours', si: 'පැය 8 ක් ඇතුළත', ta: '8 மணி நேரத்திற்குள்' },
  about_t_12h: { en: 'Within 12 hours', si: 'පැය 12 ක් ඇතුළත', ta: '12 மணி நேரத்திற்குள்' },
  about_t_1d: { en: 'Within 1 business day', si: 'වැඩකරන දින 1 ක් ඇතුළත', ta: '1 வேலை நாளுக்குள்' },
  about_t_24h: { en: '24 hours', si: 'පැය 24', ta: '24 மணி நேரம்' },
  about_t_24_48h: { en: '24–48 hours', si: 'පැය 24–48', ta: '24–48 மணி நேரம்' },
  about_t_next_shift: { en: 'Next scheduled shift', si: 'ඊළඟ නියමිත මුරය', ta: 'அடுத்த திட்டமிட்ட பணி' },
  about_t_2_4d: { en: '2–4 business days', si: 'වැඩකරන දින 2–4', ta: '2–4 வேலை நாட்கள்' },
  about_t_3_5d: { en: '3–5 business days', si: 'වැඩකරන දින 3–5', ta: '3–5 வேலை நாட்கள்' },
  about_cta_title: {
    en: 'Ready to help improve your neighborhood?',
    si: 'ඔබේ ප්‍රදේශය දියුණු කිරීමට එක්වීමට සූදානම්ද?',
    ta: 'உங்கள் பகுதியை மேம்படுத்தத் தயாரா?',
  },
  about_cta_desc: {
    en: 'Submit a new public issue report in minutes or track live progress using any CivicTrack reference number.',
    si: 'විනාඩි කිහිපයකින් නව වාර්තාවක් යවන්න හෝ ඕනෑම යොමු අංකයකින් සජීවී ප්‍රගතිය පරීක්ෂා කරන්න.',
    ta: 'சில நிமிடங்களில் புதிய புகாரைச் சமர்ப்பிக்கவும் அல்லது எந்தக் குறிப்பு எண்ணைக் கொண்டும் நேரடி முன்னேற்றத்தைக் காணவும்.',
  },
  about_video_kicker: {
    en: 'Interactive Walkthrough',
    si: 'ක්‍රියාකාරී වීඩියෝ මාර්ගෝපදේශය',
    ta: 'ஊடாடும் வீடியோ வழிகாட்டி',
  },
  about_video_heading: {
    en: 'How CivicTrack Works — Step-by-Step Video',
    si: 'CivicTrack වැඩ කරන ආකාරය — වීඩියෝව බලන්න',
    ta: 'CivicTrack செயல்படும் விதம் — வீடியோ வழிகாட்டி',
  },
  about_video_subtitle: {
    en: 'Press play to watch a 36-second narrated walkthrough of how residents, administrators, and field officers resolve public issues together.',
    si: 'පුරවැසියන්, පරිපාලකයින් සහ ක්ෂේත්‍ර නිලධාරීන් එක්ව පොදු ගැටලු විසඳන ආකාරය තත්පර 36ක වීඩියෝවකින් නරඹන්න.',
    ta: 'குடியிருப்பாளர்கள், நிர்வாகிகள் மற்றும் கள அதிகாரிகள் இணைந்து பொதுப் பிரச்சினைகளைத் தீர்க்கும் 36 விநாடி வீடியோவைப் பாருங்கள்.',
  },
  about_video_play: { en: 'Play Walkthrough', si: 'වීඩියෝව නරඹන්න', ta: 'வீடியோவை இயக்கவும்' },
  about_video_pause: { en: 'Pause', si: 'නවත්වන්න', ta: 'இடைநிறுத்து' },
  about_video_replay: { en: 'Replay', si: 'නැවත බලන්න', ta: 'மீண்டும் இயக்கு' },
  about_video_prev: { en: 'Previous scene', si: 'පෙර දර්ශනය', ta: 'முந்தைய காட்சி' },
  about_video_next: { en: 'Next scene', si: 'ඊළඟ දර්ශනය', ta: 'அடுத்த காட்சி' },
  about_video_upload_own: {
    en: 'Play my own video file',
    si: 'මගේ වීඩියෝවක් දාන්න',
    ta: 'எனது வீடியோவை இயக்க',
  },
  about_video_back_to_guide: {
    en: 'Back to walkthrough',
    si: 'මාර්ගෝපදේශයට ආපසු',
    ta: 'வழிகாட்டிக்குத் திரும்பு',
  },
  about_video_local_note: {
    en: 'Previewing local video (plays in this browser session only).',
    si: 'ඔබේ උපාංගයෙන් තෝරාගත් වීඩියෝව දැන් ධාවනය වේ.',
    ta: 'உங்கள் சாதனத்திலிருந்து தேர்ந்தெடுக்கப்பட்ட வீடியோ இயங்குகிறது.',
  },
  about_video_s1_title: {
    en: 'Welcome to CivicTrack',
    si: 'CivicTrack වෙත සාදරයෙන් පිළිගනිමු',
    ta: 'CivicTrack-க்கு வரவேற்கிறோம்',
  },
  about_video_s1_caption: {
    en: 'Open the platform in English, Sinhala, or Tamil and browse municipal service categories across Sri Lanka.',
    si: 'ඉංග්‍රීසි, සිංහල හෝ දෙමළ භාෂාවෙන් පද්ධතිය විවෘත කර ඔබේ ප්‍රදේශයේ නාගරික සේවා වර්ග තෝරාගන්න.',
    ta: 'ஆங்கிலம், சிங்களம் அல்லது தமிழ் மொழியில் தளத்தைத் திறந்து உங்கள் பகுதி நகராட்சி சேவைகளைப் பாருங்கள்.',
  },
  about_video_s2_title: {
    en: 'Submit an Issue with Photo',
    si: 'ඡායාරූපය සමඟ ගැටලුව දන්වන්න',
    ta: 'புகைப்படத்துடன் புகாரைச் சமர்ப்பிக்கவும்',
  },
  about_video_s2_caption: {
    en: 'Sign in, choose the category and district, describe the landmark, and attach a clear photo of the issue.',
    si: 'ගිණුමට පිවිස වර්ගය, දිස්ත්‍රික්කය, ස්ථානය සඳහන් කර ගැටලුවේ පැහැදිලි ඡායාරූපයක් එක් කරන්න.',
    ta: 'உள்நுழைந்து வகை, மாவட்டம், அடையாளம் ஆகியவற்றை உள்ளிட்டு தெளிவான புகைப்படத்தை இணைக்கவும்.',
  },
  about_video_s3_title: {
    en: 'Get a Unique Reference Code',
    si: 'විශේෂ යොමු අංකයක් ලබාගන්න',
    ta: 'தனிப்பட்ட குறிப்பு எண்ணைப் பெறுங்கள்',
  },
  about_video_s3_caption: {
    en: 'CivicTrack saves your report and immediately issues a tracking code like CT-2026-104218 for easy follow-up.',
    si: 'වාර්තාව සුරැකුණු වහාම පහසුවෙන් නිරීක්ෂණය කළ හැකි CT-2026-104218 වැනි යොමු අංකයක් ලැබේ.',
    ta: 'புகார் சேமிக்கப்பட்டதும் CT-2026-104218 போன்ற கண்காணிப்பு எண் உடனடியாக வழங்கப்படும்.',
  },
  about_video_s4_title: {
    en: 'Admin Review & Officer Dispatch',
    si: 'පරිපාලක පරීක්ෂාව සහ නිලධාරී පැවරීම',
    ta: 'நிர்வாக ஆய்வு & அதிகாரி நியமனம்',
  },
  about_video_s4_caption: {
    en: 'Administrators monitor live district analytics and assign each incoming case to the responsible field officer.',
    si: 'පරිපාලකයින් විසින් සජීවී දත්ත පරීක්ෂා කර සෑම වාර්තාවක්ම අදාළ ක්ෂේත්‍ර නිලධාරියාට පවරනු ලැබේ.',
    ta: 'நிர்வாகிகள் நேரடி மாவட்டத் தரவுகளைப் பார்த்து ஒவ்வொரு புகாரையும் உரிய கள அதிகாரிக்கு நியமிப்பார்கள்.',
  },
  about_video_s5_title: {
    en: 'Site Inspection & Direct Replies',
    si: 'ස්ථානීය පරීක්ෂාව සහ සෘජු පිළිතුරු',
    ta: 'கள ஆய்வு & நேரடி பதில்கள்',
  },
  about_video_s5_caption: {
    en: 'Field officers inspect the photo, visit the location, post official remarks, and reply directly to residents.',
    si: 'ක්ෂේත්‍ර නිලධාරීන් ස්ථානය පරීක්ෂා කර නිල සටහන් තබමින් පුරවැසියාට සෘජුවම පිළිතුරු එවනු ලැබේ.',
    ta: 'கள அதிகாரிகள் இடத்தை ஆய்வு செய்து குறிப்புகள் பதிவிட்டு குடியிருப்பாளருக்கு நேரடியாகப் பதிலளிப்பார்கள்.',
  },
  about_video_s6_title: {
    en: 'Transparent Public Resolution',
    si: 'විනිවිදභාවයෙන් යුත් විසඳුම',
    ta: 'வெளிப்படையான பொது தீர்வு',
  },
  about_video_s6_caption: {
    en: 'Anyone can enter the reference number on the Track page to view the full timestamped timeline from start to finish.',
    si: 'ආරම්භයේ සිට විසඳුම දක්වා සම්පූර්ණ කාලරේඛාව ඕනෑම අයෙකුට Track පිටුවෙන් පරීක්ෂා කළ හැක.',
    ta: 'தொடக்கம் முதல் முடிவு வரை முழு காலவரிசையை எவரும் Track பக்கத்தில் பார்க்கலாம்.',
  },

  // Contact Page
  contact_kicker: { en: 'Public Inquiries', si: 'පොදු විමසීම්', ta: 'பொது விசாரணைகள்' },
  contact_title: { en: 'Contact the Municipal Desk', si: 'නාගරික සේවා අංශය අමතන්න', ta: 'நகராட்சி சேவை பிரிவைத் தொடர்பு கொள்ள' },
  contact_subtitle: {
    en: 'Reach our support team for general service inquiries, accessibility assistance, or feedback on CivicTrack. For infrastructure issues, please submit an official report.',
    si: 'සාමාන්‍ය සේවා විමසීම්, සහාය හෝ CivicTrack පිළිබඳ ප්‍රතිචාර සඳහා අප හා සම්බන්ධ වන්න. මාර්ග/ජල/වීදි ලාම්පු ගැටලු සඳහා නිල වාර්තාවක් යවන්න.',
    ta: 'பொது சேவை விசாரணைகள், உதவி அல்லது கருத்துக்களுக்கு எங்களைத் தொடர்பு கொள்ளவும். உள்கட்டமைப்புப் பிரச்சினைகளுக்கு அதிகாரப்பூர்வ புகாரைச் சமர்ப்பிக்கவும்.',
  },
  contact_full_name: { en: 'Full name', si: 'සම්පූර්ණ නම', ta: 'முழுப் பெயர்' },
  contact_email: { en: 'Email address', si: 'විද්‍යුත් තැපෑල', ta: 'மின்னஞ்சல் முகவரி' },
  contact_subject: { en: 'Subject', si: 'මාතෘකාව', ta: 'பொருள்' },
  contact_message: { en: 'Message', si: 'පණිවිඩය', ta: 'செய்தி' },
  contact_send: { en: 'Send Message', si: 'පණිවිඩය යවන්න', ta: 'செய்தியை அனுப்பவும்' },
  contact_sending: { en: 'Sending message...', si: 'යවමින් පවතී...', ta: 'அனுப்புகிறது...' },
  contact_name_ph: { en: 'Enter your full name', si: 'ඔබේ සම්පූර්ණ නම ඇතුළත් කරන්න', ta: 'உங்கள் முழுப் பெயரை உள்ளிடவும்' },
  contact_subject_ph: { en: 'How can we help you?', si: 'අපට ඔබට උදව් කළ හැක්කේ කෙසේද?', ta: 'நாங்கள் எவ்வாறு உதவ முடியும்?' },
  contact_message_ph: {
    en: 'Provide details about your question or request...',
    si: 'ඔබේ ප්‍රශ්නය හෝ ඉල්ලීම පිළිබඳ විස්තර සඳහන් කරන්න...',
    ta: 'உங்கள் கேள்வி அல்லது கோரிக்கையை விரிவாகக் குறிப்பிடவும்...',
  },
  contact_ops_center: { en: 'Municipal Operations Center', si: 'නාගරික මෙහෙයුම් මධ්‍යස්ථානය', ta: 'நகராட்சி செயல்பாட்டு மையம்' },
  contact_hotline: { en: 'Service Hotline', si: 'ක්ෂණික ඇමතුම් අංකය', ta: 'சேவை தொலைபேசி எண்' },
  contact_email_support: { en: 'Email Support', si: 'විද්‍යුත් තැපැල් සහාය', ta: 'மின்னஞ்சல் ஆதரவு' },
  contact_hours: { en: 'Office Hours', si: 'කාර්යාල වේලාවන්', ta: 'அலுவலக நேரங்கள்' },
  contact_hours_1: {
    en: 'Monday to Friday: 08:00 – 17:30',
    si: 'සඳුදා සිට සිකුරාදා දක්වා: 08:00 – 17:30',
    ta: 'திங்கள் முதல் வெள்ளி வரை: 08:00 – 17:30',
  },
  contact_hours_2: {
    en: 'Saturday (Emergency Dispatch): 09:00 – 13:00',
    si: 'සෙනසුරාදා (හදිසි සේවා): 09:00 – 13:00',
    ta: 'சனிக்கிழமை (அவசர பிரிவு): 09:00 – 13:00',
  },
  contact_hours_3: {
    en: 'Online report submission is open 24 hours a day.',
    si: 'මාර්ගගත වාර්තා යැවීම දවසේ පැය 24 පුරා විවෘතයි.',
    ta: 'ஆன்லைன் புகார் சமர்ப்பிப்பு 24 மணி நேரமும் திறந்துள்ளது.',
  },

  // Auth Page
  auth_portal_kicker: { en: 'CivicTrack Account Portal', si: 'CivicTrack ගිණුම් ද්වාරය', ta: 'CivicTrack கணக்கு தளம்' },
  auth_login_title: { en: 'Sign in to your account', si: 'ඔබේ ගිණුමට පිවිසෙන්න', ta: 'உங்கள் கணக்கில் உள்நுழையவும்' },
  auth_register_title: { en: 'Create a resident account', si: 'පුරවැසි ගිණුමක් සාදන්න', ta: 'குடியிருப்பாளர் கணக்கை உருவாக்கவும்' },
  auth_login_sub: {
    en: 'Access your resident, officer, or administrator dashboard.',
    si: 'ඔබේ පුරවැසි, නිලධාරී හෝ පරිපාලක පුවරුවට පිවිසෙන්න.',
    ta: 'உங்கள் குடியிருப்பாளர், அதிகாரி அல்லது நிர்வாக பலகையை அணுகவும்.',
  },
  auth_register_sub: {
    en: 'Register to submit public issue reports and follow updates.',
    si: 'පොදු ගැටලු වාර්තා කිරීමට සහ පිළිතුරු ලබා ගැනීමට ලියාපදිංචි වන්න.',
    ta: 'பொதுப் பிரச்சினைகளைப் புகாரளிக்கவும் பதில்களைப் பெறவும் பதிவு செய்யவும்.',
  },
  auth_google: { en: 'Continue with Google', si: 'Google හරහා පිවිසෙන්න', ta: 'Google மூலம் தொடரவும்' },
  auth_or_email: { en: 'or use email & password', si: 'නැතහොත් විද්‍යුත් තැපෑල භාවිත කරන්න', ta: 'அல்லது மின்னஞ்சல் & கடவுச்சொல் பயன்படுத்தவும்' },
  auth_phone: { en: 'Phone number', si: 'දුරකථන අංකය', ta: 'தொலைபேசி எண்' },
  auth_address: { en: 'Address', si: 'ලිපිනය', ta: 'முகவரி' },
  auth_password: { en: 'Password', si: 'මුරපදය', ta: 'கடவுச்சொல்' },
  auth_confirm_password: { en: 'Confirm password', si: 'මුරපදය තහවුරු කරන්න', ta: 'கடவுச்சொல்லை உறுதிப்படுத்தவும்' },
  auth_please_wait: { en: 'Please wait...', si: 'රැඳී සිටින්න...', ta: 'தயவுசெய்து காத்திருக்கவும்...' },
  auth_create_account: { en: 'Create Account', si: 'ගිණුම සාදන්න', ta: 'கணக்கை உருவாக்கு' },
  auth_new_user: { en: 'New to CivicTrack?', si: 'CivicTrack වෙත අලුත්ද?', ta: 'CivicTrack-க்கு புதியவரா?' },
  auth_register_link: { en: 'Register an account', si: 'ගිණුමක් ලියාපදිංචි කරන්න', ta: 'புதிய கணக்கை பதிவு செய்யவும்' },
  auth_have_account: { en: 'Already have an account?', si: 'දැනටමත් ගිණුමක් තිබේද?', ta: 'ஏற்கனவே கணக்கு உள்ளதா?' },

  // Report Issue Page
  report_signin_title: {
    en: 'Sign in required to submit a report',
    si: 'වාර්තාවක් යැවීමට පිවිසීම අවශ්‍යයි',
    ta: 'புகார் அளிக்க உள்நுழைவு தேவை',
  },
  report_signin_desc: {
    en: 'Every submitted report is securely linked to your resident account so you can track updates and receive official remarks.',
    si: 'යාවත්කාලීන සහ නිල පිළිතුරු ලබා ගැනීමට ඔබේ සෑම වාර්තාවක්ම ආරක්ෂිතව ඔබේ ගිණුමට සම්බන්ධ කරනු ලැබේ.',
    ta: 'புதுப்பிப்புகள் மற்றும் அதிகாரப்பூர்வ பதில்களைப் பெற ஒவ்வொரு புகாரும் உங்கள் கணக்குடன் பாதுகாப்பாக இணைக்கப்படும்.',
  },
  report_kicker: { en: 'New Submission', si: 'නව වාර්තාවක්', ta: 'புதிய புகார்' },
  report_title: { en: 'Report a Public Issue', si: 'පොදු ගැටලුවක් වාර්තා කරන්න', ta: 'பொது பிரச்சினையைப் புகாரளிக்கவும்' },
  report_submitting_as: { en: 'Submitting as', si: 'ඉදිරිපත් කරන්නේ', ta: 'சமர்ப்பிப்பவர்' },
  report_issue_title: { en: 'Issue title', si: 'ගැටලුවේ මාතෘකාව', ta: 'புகார் தலைப்பு' },
  report_category: { en: 'Issue category', si: 'ගැටලුවේ වර්ගය', ta: 'புகார் வகை' },
  report_district: { en: 'District', si: 'දිස්ත්‍රික්කය', ta: 'மாவட்டம்' },
  report_location: { en: 'Specific location / landmark', si: 'නිවැරදි ස්ථානය / හඳුනාගැනීමේ ලකුණ', ta: 'சரியான இடம் / அடையாளம்' },
  report_description: { en: 'Issue description', si: 'ගැටලුවේ විස්තරය', ta: 'புகார் விவரம்' },
  report_photo_label: {
    en: 'Optional photograph (JPEG, PNG, or WebP, max 2 MB)',
    si: 'ඡායාරූපයක් එක් කරන්න (JPEG, PNG, WebP · උපරිම 2 MB)',
    ta: 'புகைப்படம் (விரும்பினால்: JPEG, PNG, WebP · அதிகபட்சம் 2 MB)',
  },
  report_choose_image: { en: 'Click to choose an image', si: 'ඡායාරූපයක් තෝරන්න', ta: 'புகைப்படத்தைத் தேர்ந்தெடுக்கவும்' },
  report_submit_btn: { en: 'Submit Report', si: 'වාර්තාව යවන්න', ta: 'புகாரைச் சமர்ப்பிக்கவும்' },
  report_submitting: { en: 'Submitting report...', si: 'යවමින් පවතී...', ta: 'சமர்ப்பிக்கிறது...' },
  report_cancel: { en: 'Cancel', si: 'අවලංගු කරන්න', ta: 'ரத்து செய்' },
  report_success_title: {
    en: 'Report Submitted Successfully',
    si: 'වාර්තාව සාර්ථකව ඉදිරිපත් කරන ලදී',
    ta: 'புகார் வெற்றிகரமாகச் சமர்ப்பிக்கப்பட்டது',
  },
  report_copy: { en: 'Copy', si: 'පිටපත් කරන්න', ta: 'நகலெடு' },
  report_copied: { en: 'Copied', si: 'පිටපත් කළා', ta: 'நகலெடுக்கப்பட்டது' },
  report_track_this: { en: 'Track This Report', si: 'මෙම වාර්තාව සොයන්න', ta: 'இந்த புகாரைக் கண்காணிக்க' },
  report_go_dashboard: { en: 'Go to My Dashboard', si: 'මගේ පුවරුවට යන්න', ta: 'எனது பலகைக்குச் செல்ல' },

  // Replies thread
  replies_heading: { en: 'Replies & Messages', si: 'පිළිතුරු සහ පණිවිඩ', ta: 'பதில்கள் & செய்திகள்' },
  replies_empty_readonly: {
    en: 'No replies have been posted on this report yet.',
    si: 'මෙම වාර්තාවට තවමත් පිළිතුරු ලැබී නැත.',
    ta: 'இந்த புகாருக்கு இன்னும் பதில்கள் எதுவும் பதிவிடப்படவில்லை.',
  },
  replies_empty_interactive: {
    en: 'No messages yet. Send a reply below to start the conversation.',
    si: 'තවමත් පණිවිඩ නැත. සංවාදය ආරම්භ කිරීමට පහතින් පිළිතුරක් යවන්න.',
    ta: 'இன்னும் செய்திகள் இல்லை. உரையாடலைத் தொடங்க கீழே பதில் அனுப்பவும்.',
  },
  replies_send_official: { en: 'Send Reply', si: 'පිළිතුර යවන්න', ta: 'பதில் அனுப்பு' },
  replies_send_followup: { en: 'Send Follow-Up', si: 'පසුවිපරම් පණිවිඩය යවන්න', ta: 'தொடர் செய்தி அனுப்பு' },
  replies_sending: { en: 'Sending...', si: 'යවමින්...', ta: 'அனுப்புகிறது...' },
  replies_ph_user: {
    en: 'Write a follow-up question or extra details for the officer...',
    si: 'නිලධාරියා සඳහා අමතර විස්තරයක් හෝ ප්‍රශ්නයක් ලියන්න...',
    ta: 'அதிகாரிக்கு கூடுதல் விவரங்கள் அல்லது கேள்வியை எழுதவும்...',
  },
  replies_ph_official: {
    en: 'Write a direct reply to the resident...',
    si: 'පුරවැසියාට සෘජු පිළිතුරක් ලියන්න...',
    ta: 'குடியிருப்பாளருக்கு நேரடி பதிலை எழுதவும்...',
  },
  role_admin: { en: 'Municipal Admin', si: 'නාගරික පරිපාලක', ta: 'நகராட்சி நிர்வாகி' },
  role_officer: { en: 'Field Officer', si: 'ක්ෂේත්‍ර නිලධාරී', ta: 'கள அதிகாரி' },
  role_resident: { en: 'Resident', si: 'පුරවැසියා', ta: 'குடியிருப்பாளர்' },

  // Shared Dashboard & Table labels
  dash_sign_out: { en: 'Sign Out', si: 'පිටවන්න', ta: 'வெளியேறு' },
  dash_welcome: { en: 'Welcome', si: 'ආයුබෝවන්', ta: 'வரவேற்கிறோம்' },
  dash_signed_in_as: { en: 'Signed in as', si: 'පිවිස සිටින්නේ', ta: 'உள்நுழைந்தவர்' },
  dash_col_ref: { en: 'Reference', si: 'යොමු අංකය', ta: 'குறிப்பு எண்' },
  dash_col_title: { en: 'Issue Title', si: 'ගැටලුවේ මාතෘකාව', ta: 'புகார் தலைப்பு' },
  dash_col_short_title: { en: 'Title', si: 'මාතෘකාව', ta: 'தலைப்பு' },
  dash_col_category: { en: 'Category', si: 'වර්ගය', ta: 'வகை' },
  dash_col_district: { en: 'District', si: 'දිස්ත්‍රික්කය', ta: 'மாவட்டம்' },
  dash_col_location: { en: 'Location', si: 'ස්ථානය', ta: 'இடம்' },
  dash_col_submitted: { en: 'Submitted', si: 'ඉදිරිපත් කළේ', ta: 'சமர்ப்பிக்கப்பட்டது' },
  dash_col_updated: { en: 'Updated', si: 'යාවත්කාලීන', ta: 'புதுப்பிப்பு' },
  dash_col_date: { en: 'Date', si: 'දිනය', ta: 'தேதி' },
  dash_col_status: { en: 'Status', si: 'තත්ත්වය', ta: 'நிலை' },
  dash_col_replies: { en: 'Replies', si: 'පිළිතුරු', ta: 'பதில்கள்' },
  dash_col_officer: { en: 'Officer', si: 'නිලධාරී', ta: 'அதிகாரி' },
  dash_col_assigned_officer: { en: 'Assigned Officer', si: 'පැවරූ නිලධාරී', ta: 'நியமிக்கப்பட்ட அதிகாரி' },
  dash_col_action: { en: 'Action', si: 'ක්‍රියාව', ta: 'செயல்' },
  dash_unassigned: { en: 'Unassigned', si: 'පවරා නැත', ta: 'நியமிக்கப்படவில்லை' },
  dash_all_statuses: { en: 'All Statuses', si: 'සියලු තත්ත්ව', ta: 'அனைத்து நிலைகள்' },
  dash_all_categories: { en: 'All Categories', si: 'සියලු වර්ග', ta: 'அனைத்து வகைகள்' },
  dash_status_history: { en: 'Status History', si: 'තත්ත්ව ඉතිහාසය', ta: 'நிலை வரலாறு' },
  dash_by: { en: 'By', si: 'විසින්', ta: 'மூலம்' },
  dash_loading: { en: 'Loading...', si: 'පූරණය වෙමින්...', ta: 'ஏற்றுகிறது...' },
  dash_new_badge: { en: 'new', si: 'අලුත්', ta: 'புதிய' },
  dash_close: { en: 'Close modal', si: 'වසන්න', ta: 'மூடு' },

  // Resident Dashboard
  user_dash_kicker: { en: 'Resident Dashboard', si: 'පුරවැසි පුවරුව', ta: 'குடியிருப்பாளர் பலகை' },
  user_report_new: { en: 'Report New Issue', si: 'නව ගැටලුවක් දන්වන්න', ta: 'புதிய புகார் அளிக்க' },
  user_unread_prefix: { en: 'You have', si: 'ඔබට', ta: 'உங்களுக்கு' },
  user_unread_mid_one: { en: 'new reply', si: 'නව පිළිතුරක් ඇත', ta: 'புதிய பதில் உள்ளது' },
  user_unread_mid_many: { en: 'new replies', si: 'නව පිළිතුරු ඇත', ta: 'புதிய பதில்கள் உள்ளன' },
  user_unread_suffix: {
    en: 'from municipal officers on your submitted reports.',
    si: 'නිලධාරීන්ගෙන් ඔබේ වාර්තා වලට.',
    ta: 'நகராட்சி அதிகாரிகளிடம் இருந்து உங்கள் புகார்களுக்கு.',
  },
  user_read_latest: { en: 'Read Latest Reply', si: 'නවතම පිළිතුර බලන්න', ta: 'சமீபத்திய பதிலைப் பார்க்க' },
  user_stat_total: { en: 'Total Reports Submitted', si: 'ඉදිරිපත් කළ මුළු වාර්තා', ta: 'சமர்ப்பித்த மொத்த புகார்கள்' },
  user_stat_pending: { en: 'Pending (Submitted)', si: 'පොරොත්තු (ලැබී ඇත)', ta: 'நிலுவையில் உள்ளவை' },
  user_recent_replies: { en: 'Recent Replies on Your Reports', si: 'ඔබේ වාර්තාවලට ලැබුණු නවතම පිළිතුරු', ta: 'உங்கள் புகார்களின் சமீபத்திய பதில்கள்' },
  user_active_threads: { en: 'active threads', si: 'සංවාද', ta: 'செயலில் உள்ள உரையாடல்கள்' },
  user_open_replies: { en: 'Open Replies', si: 'පිළිතුරු බලන්න', ta: 'பதில்களைத் திற' },
  user_your_reports: { en: 'Your Recent Reports', si: 'ඔබේ නවතම වාර්තා', ta: 'உங்கள் சமீபத்திய புகார்கள்' },
  user_records: { en: 'records', si: 'වාර්තා', ta: 'பதிவுகள்' },
  user_empty_reports: {
    en: 'You have not submitted any public issue reports yet.',
    si: 'ඔබ තවමත් කිසිදු පොදු ගැටලු වාර්තාවක් ඉදිරිපත් කර නැත.',
    ta: 'நீங்கள் இன்னும் எந்த பொது புகாரையும் சமர்ப்பிக்கவில்லை.',
  },
  user_submit_first: { en: 'Submit Your First Report', si: 'ඔබේ පළමු වාර්තාව යවන්න', ta: 'முதல் புகாரைச் சமர்ப்பிக்கவும்' },
  user_view_replies: { en: 'View Replies', si: 'පිළිතුරු බලන්න', ta: 'பதில்களைப் பார்க்க' },

  // Officer Dashboard
  officer_kicker: { en: 'Officer Workspace', si: 'නිලධාරී කාර්ය පුවරුව', ta: 'அதிகாரி பணியிடம்' },
  officer_title: { en: 'Assigned Issue Cases', si: 'පැවරූ ගැටලු වාර්තා', ta: 'ஒதுக்கப்பட்ட புகார் வழக்குகள்' },
  officer_search_ph: {
    en: 'Search reference, title, or location...',
    si: 'යොමු අංකය, මාතෘකාව හෝ ස්ථානය සොයන්න...',
    ta: 'குறிப்பு எண், தலைப்பு அல்லது இடத்தைத் தேடுக...',
  },
  officer_queue: { en: 'Assigned Queue', si: 'පැවරූ පෝලිම', ta: 'ஒதுக்கப்பட்ட வரிசை' },
  officer_assigned_count: { en: 'assigned', si: 'පැවරී ඇත', ta: 'ஒதுக்கப்பட்டது' },
  officer_empty: {
    en: 'No reports are currently assigned to you matching these filters.',
    si: 'මෙම පෙරහනට ගැලපෙන කිසිදු වාර්තාවක් ඔබට පවරා නැත.',
    ta: 'இந்த வடிப்பான்களுக்குப் பொருந்தும் புகார்கள் எதுவும் உங்களுக்கு ஒதுக்கப்படவில்லை.',
  },
  officer_manage_case: { en: 'Manage Case', si: 'කළමනාකරණය', ta: 'வழக்கை நிர்வகி' },
  officer_update_heading: { en: 'Update Status & Remarks', si: 'තත්ත්වය සහ සටහන් යාවත්කාලීන කරන්න', ta: 'நிலை & குறிப்புகளைப் புதுப்பிக்கவும்' },
  officer_issue_status: { en: 'Issue status', si: 'ගැටලුවේ තත්ත්වය', ta: 'புகார் நிலை' },
  officer_remarks_label: { en: 'Officer remarks', si: 'නිලධාරී සටහන්', ta: 'அதிகாரி குறிப்புகள்' },
  officer_remarks_ph: {
    en: 'Summarize inspection findings, crew dispatch, or completion verification...',
    si: 'පරීක්ෂණ ප්‍රතිඵල, කණ්ඩායම් යෙදවීම හෝ අවසන් තහවුරු කිරීම සටහන් කරන්න...',
    ta: 'ஆய்வு முடிவுகள், பணிக்குழு அனுப்புதல் அல்லது முடித்த உறுதிப்படுத்தலை சுருக்கமாக எழுதவும்...',
  },
  officer_save_update: { en: 'Save Update', si: 'යාවත්කාලීනය සුරකින්න', ta: 'புதுப்பிப்பைச் சேமி' },
  officer_saving: { en: 'Saving...', si: 'සුරකිමින්...', ta: 'சேமிக்கிறது...' },

  // Admin Dashboard
  admin_kicker: { en: 'Administrator Console', si: 'පරිපාලක පාලන පුවරුව', ta: 'நிர்வாக பணியகம்' },
  admin_title: { en: 'CivicTrack Operations', si: 'CivicTrack මෙහෙයුම්', ta: 'CivicTrack செயல்பாடுகள்' },
  admin_tab_overview: { en: 'Overview', si: 'සාරාංශය', ta: 'மேலோட்டம்' },
  admin_tab_reports: { en: 'All Reports', si: 'සියලු වාර්තා', ta: 'அனைத்து புகார்கள்' },
  admin_tab_users: { en: 'Users', si: 'පරිශීලකයින්', ta: 'பயனர்கள்' },
  admin_tab_categories: { en: 'Categories', si: 'වර්ගීකරණ', ta: 'வகைகள்' },
  admin_tab_messages: { en: 'Messages', si: 'පණිවිඩ', ta: 'செய்திகள்' },
  admin_stat_users: { en: 'Registered Users', si: 'ලියාපදිංචි පරිශීලකයින්', ta: 'பதிவு செய்த பயனர்கள்' },
  admin_chart_status: { en: 'Reports Overview by Status', si: 'තත්ත්වය අනුව වාර්තා', ta: 'நிலை வாரியாக புகார்கள்' },
  admin_chart_category: { en: 'Reports by Category', si: 'වර්ගය අනුව වාර්තා', ta: 'வகை வாரியாக புகார்கள்' },
  admin_recent_reports: { en: 'Recent Reports', si: 'නවතම වාර්තා', ta: 'சமீபத்திய புகார்கள்' },
  admin_manage_all: { en: 'Manage all reports', si: 'සියලු වාර්තා කළමනාකරණය කරන්න', ta: 'அனைத்து புகார்களையும் நிர்வகி' },
  admin_open: { en: 'Open', si: 'විවෘත කරන්න', ta: 'திற' },
  admin_details_assign: { en: 'Details / Assign', si: 'විස්තර / පවරන්න', ta: 'விவரம் / ஒதுக்கு' },
  admin_search_ph: { en: 'Search reference, title, district...', si: 'යොමු අංකය, මාතෘකාව, දිස්ත්‍රික්කය...', ta: 'குறிப்பு எண், தலைப்பு, மாவட்டம்...' },
  admin_no_match: { en: 'No reports match the current filters.', si: 'පෙරහනට ගැලපෙන වාර්තා නැත.', ta: 'இந்த வடிப்பானுக்குப் பொருந்தும் புகார்கள் இல்லை.' },
  admin_create_user: { en: 'Create Officer or User Account', si: 'නිලධාරී හෝ පරිශීලක ගිණුමක් සාදන්න', ta: 'அதிகாரி அல்லது பயனர் கணக்கை உருவாக்கவும்' },
  admin_add_account: { en: 'Add Account', si: 'ගිණුම එක් කරන්න', ta: 'கணக்கைச் சேர்' },
  admin_col_fullname: { en: 'Full Name', si: 'සම්පූර්ණ නම', ta: 'முழுப் பெயர்' },
  admin_col_email: { en: 'Email', si: 'විද්‍යුත් තැපෑල', ta: 'மின்னஞ்சல்' },
  admin_col_dept: { en: 'Department', si: 'අංශය', ta: 'துறை' },
  admin_col_role: { en: 'Role', si: 'භූමිකාව', ta: 'பங்கு' },
  admin_col_joined: { en: 'Joined', si: 'එක් වූ දිනය', ta: 'இணைந்தது' },
  admin_add_category: { en: 'Add Issue Category', si: 'නව වර්ගයක් එක් කරන්න', ta: 'புகார் வகையைச் சேர்க்கவும்' },
  admin_add_category_btn: { en: 'Add Category', si: 'වර්ගය එක් කරන්න', ta: 'வகையைச் சேர்' },
  admin_active: { en: 'Active', si: 'සක්‍රීයයි', ta: 'செயலில்' },
  admin_hidden: { en: 'Hidden', si: 'සැඟවූ', ta: 'மறைக்கப்பட்டது' },
  admin_deactivate: { en: 'Deactivate', si: 'අක්‍රීය කරන්න', ta: 'செயலிழக்கச் செய்' },
  admin_activate: { en: 'Activate', si: 'සක්‍රීය කරන්න', ta: 'செயல்படுத்து' },
  admin_no_messages: { en: 'No contact form messages received yet.', si: 'තවමත් පණිවිඩ ලැබී නැත.', ta: 'இன்னும் தொடர்பு செய்திகள் எதுவும் வரவில்லை.' },
  admin_mark_read: { en: 'Mark Read', si: 'කියවූ ලෙස සලකුණු කරන්න', ta: 'படித்ததாகக் குறி' },
  admin_assign_heading: { en: 'Assign to Field Officer', si: 'ක්ෂේත්‍ර නිලධාරියෙකුට පවරන්න', ta: 'கள அதிகாரிக்கு ஒதுக்கவும்' },
  admin_assign_btn: { en: 'Assign Report', si: 'වාර්තාව පවරන්න', ta: 'புகாரை ஒதுக்கு' },
  admin_dispatch_notes: { en: 'Dispatch notes (optional)', si: 'පැවරුම් සටහන් (අත්‍යවශ්‍ය නැත)', ta: 'ஒதுக்கீடு குறிப்புகள் (விருப்பம்)' },
  admin_no_officers: { en: 'No officers available', si: 'නිලධාරීන් නොමැත', ta: 'அதிகாரிகள் இல்லை' },
  admin_save_status: { en: 'Save Status', si: 'තත්ත්වය සුරකින්න', ta: 'நிலையைச் சேமி' },
  admin_official_remarks_ph: { en: 'Official remarks', si: 'නිල සටහන්', ta: 'அதிகாரப்பூர்வ குறிப்புகள்' },
  admin_reporter: { en: 'Reporter', si: 'වාර්තාකරු', ta: 'புகார்தாரர்' },
  admin_public_record: { en: 'Public record', si: 'පොදු වාර්තාව', ta: 'பொதுப் பதிவு' },

  // Auth Setup Banner & Reference Docs
  auth_initial_setup: {
    en: 'Initial setup: no administrator account exists yet. The first account to sign in or register will automatically claim the Administrator role.',
    si: 'මූලික සැකසුම: තවමත් පරිපාලක ගිණුමක් නැත. පළමුවෙන් පිවිසෙන හෝ ලියාපදිංචි වන ගිණුමට ස්වයංක්‍රීයව පරිපාලක භූමිකාව හිමිවේ.',
    ta: 'ஆரம்ப அமைப்பு: இன்னும் நிர்வாக கணக்கு இல்லை. முதலில் உள்நுழையும் அல்லது பதிவு செய்யும் கணக்கு தானாகவே நிர்வாகி பங்கைப் பெறும்.',
  },
  docs_kicker: { en: 'Exhibition Reference', si: 'ප්‍රදර්ශන මාර්ගෝපදේශය', ta: 'கண்காட்சி குறிப்பு' },
  docs_title: {
    en: 'PHP / MySQL & XAMPP Deployment Guide',
    si: 'PHP / MySQL සහ XAMPP ස්ථාපන මාර්ගෝපදේශය',
    ta: 'PHP / MySQL & XAMPP அமைப்பு வழிகாட்டி',
  },
  docs_subtitle: {
    en: 'This live preview runs on Node.js, Express, React, and Cloud SQL (PostgreSQL). For a local XAMPP submission, download the companion MySQL schema below and follow the setup checklist.',
    si: 'මෙම සජීවී පද්ධතිය Node.js, Express, React සහ Cloud SQL මත ක්‍රියාත්මක වේ. දේශීය XAMPP භාවිතය සඳහා පහත MySQL ගොනුව බාගෙන උපදෙස් අනුගමනය කරන්න.',
    ta: 'இந்த நேரடி முன்னோட்டம் Node.js, Express, React மற்றும் Cloud SQL இல் இயங்குகிறது. உள்ளூர் XAMPP சமர்ப்பிப்புக்கு கீழேயுள்ள MySQL கோப்பைப் பதிவிறக்கி வழிமுறைகளைப் பின்பற்றவும்.',
  },
  docs_download_sql: { en: 'Download civictrack.sql', si: 'civictrack.sql බාගන්න', ta: 'civictrack.sql பதிவிறக்க' },
} as const;

export type MessageKey = keyof typeof MESSAGES;

const CATEGORY_TRANSLATIONS: Record<string, { name: Record<Language, string>; description: Record<Language, string> }> = {
  'road-damage-potholes': {
    name: {
      en: 'Road Damage & Potholes',
      si: 'මාර්ග හානි සහ වළවල්',
      ta: 'சாலை சேதம் & குழிகள்',
    },
    description: {
      en: 'Report cracked asphalt, deep potholes, sunken pavements, or unsafe road surfaces.',
      si: 'ඉරිතැලුණු මාර්ග, ගැඹුරු වළවල්, ගිලාබැසගිය පදික වේදිකා හෝ අනාරක්ෂිත මාර්ග වාර්තා කරන්න.',
      ta: 'விரிசல் விழுந்த சாலைகள், ஆழமான குழிகள் மற்றும் பாதுகாப்பற்ற நடைபாதைகளை புகாரளிக்கவும்.',
    },
  },
  'damaged-streetlights': {
    name: {
      en: 'Damaged Streetlights',
      si: 'හානි වූ වීදි ලාම්පු',
      ta: 'பழுதான தெருவிளக்குகள்',
    },
    description: {
      en: 'Report dark streets, flickering bulbs, broken poles, or exposed lighting cables.',
      si: 'අඳුරු වීදි, දැල්වෙන-නිවෙන ලාම්පු, කැඩුණු කණු හෝ විදුලි රැහැන් දෝෂ දන්වන්න.',
      ta: 'இருண்ட தெருக்கள், சிமிட்டும் விளக்குகள், உடைந்த கம்பங்கள் மற்றும் மின்கம்பி கோளாறுகளை தெரிவிக்கவும்.',
    },
  },
  'garbage-collection': {
    name: {
      en: 'Garbage Collection',
      si: 'කසළ එකතු කිරීම',
      ta: 'குப்பை சேகரிப்பு',
    },
    description: {
      en: 'Report missed waste collection shifts, overflowing bins, or illegal dumping.',
      si: 'කසළ ලොරි නොපැමිණීම, පිරීගිය කසළ බඳුන් හෝ අනවසරයෙන් කසළ දැමීම වාර්තා කරන්න.',
      ta: 'விடுபட்ட குப்பை சேகரிப்பு, நிரம்பி வழியும் தொட்டிகள் அல்லது சட்டவிரோத குப்பை கொட்டுதலை புகாரளிக்கவும்.',
    },
  },
  'blocked-drains': {
    name: {
      en: 'Blocked Drains',
      si: 'අවහිර වූ කාණු',
      ta: 'அடைபட்ட வடிகால்கள்',
    },
    description: {
      en: 'Report clogged storm drains, stagnant rainwater, or flooding along roadsides.',
      si: 'අවහිර වූ වැසි ජල කාණු, රැඳී ඇති අපජලය හෝ මාර්ග දෙපස ගංවතුර තත්ත්වයන් දන්වන්න.',
      ta: 'அடைபட்ட மழைநீர் வடிகால்கள், தேங்கிய நீர் மற்றும் சாலை ஓர வெள்ளப் பிரச்சினைகளை தெரிவிக்கவும்.',
    },
  },
  'water-leakage': {
    name: {
      en: 'Water Leakage',
      si: 'ජල කාන්දුවීම්',
      ta: 'நீர் கசிவுகள்',
    },
    description: {
      en: 'Report burst water mains, leaking street valves, or continuous clean water loss.',
      si: 'පුපුරා ගිය ජල නල, කාන්දු වන වෑල්ව හෝ අඛණ්ඩව ජලය අපතේ යෑම් වාර්තා කරන්න.',
      ta: 'உடைந்த நீர் குழாய்கள், கசியும் வால்வுகள் அல்லது தொடர்ச்சியான நீர் விரயத்தை புகாரளிக்கவும்.',
    },
  },
  'other-public-issues': {
    name: {
      en: 'Other Public Issues',
      si: 'වෙනත් පොදු ගැටලු',
      ta: 'பிற பொது பிரச்சினைகள்',
    },
    description: {
      en: 'Report damaged bus shelters, park benches, fallen trees, or civic signage issues.',
      si: 'හානි වූ බස් නැවතුම්පොළවල්, උද්‍යාන බංකු, කඩා වැටුණු ගස් හෝ මාර්ග සංඥා ගැටලු දන්වන්න.',
      ta: 'சேதமடைந்த பேருந்து நிழற்குடைகள், பூங்கா இருக்கைகள், விழுந்த மரங்கள் மற்றும் பலகை கோளாறுகளை தெரிவிக்கவும்.',
    },
  },
};

const DISTRICT_TRANSLATIONS: Record<string, Record<Language, string>> = {
  'Central District': { en: 'Central District', si: 'මධ්‍යම දිස්ත්‍රික්කය', ta: 'மத்திய மாவட்டம்' },
  'North District': { en: 'North District', si: 'උතුරු දිස්ත්‍රික්කය', ta: 'வடக்கு மாவட்டம்' },
  'South District': { en: 'South District', si: 'දකුණු දිස්ත්‍රික්කය', ta: 'தெற்கு மாவட்டம்' },
  'East District': { en: 'East District', si: 'නැගෙනහිර දිස්ත්‍රික්කය', ta: 'கிழக்கு மாவட்டம்' },
  'West District': { en: 'West District', si: 'බටහිර දිස්ත්‍රික්කය', ta: 'மேற்கு மாவட்டம்' },
  'Harbour Ward': { en: 'Harbour Ward', si: 'වරාය කොට්ඨාසය', ta: 'துறைமுகப் பிரிவு' },
  'University Quarter': { en: 'University Quarter', si: 'විශ්වවිද්‍යාල කලාපය', ta: 'பல்கலைக்கழக பகுதி' },
  Other: { en: 'Other', si: 'වෙනත්', ta: 'மற்றவை' },
};

interface I18nContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: MessageKey) => string;
  pageLabel: (page: AppPage) => string;
  translateStatus: (status: ReportStatus) => string;
  translateCategoryName: (slug: string, fallback: string) => string;
  translateCategoryDesc: (slug: string, fallback: string) => string;
  translateDistrict: (district: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function readInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'si' || saved === 'ta' || saved === 'en') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(readInitialLanguage);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = useCallback((key: MessageKey) => MESSAGES[key][lang], [lang]);

  const pageLabel = useCallback(
    (page: AppPage): string => {
      switch (page) {
        case 'home':
          return t('page_home');
        case 'track':
          return t('page_track');
        case 'about':
          return t('page_about');
        case 'contact':
          return t('page_contact');
        case 'report':
          return t('page_report');
        case 'login':
          return t('page_login');
        case 'register':
          return t('page_register');
        case 'user-dashboard':
          return t('page_user_dashboard');
        case 'officer-dashboard':
          return t('page_officer_dashboard');
        case 'admin-dashboard':
          return t('page_admin_dashboard');
        case 'xampp-guide':
          return t('page_xampp_guide');
        default:
          return t('page_home');
      }
    },
    [t],
  );

  const translateStatus = useCallback(
    (status: ReportStatus): string => {
      switch (status) {
        case 'Submitted':
          return t('status_submitted');
        case 'In Progress':
          return t('status_in_progress');
        case 'Resolved':
          return t('status_resolved');
        case 'Rejected':
          return t('status_rejected');
        default:
          return status;
      }
    },
    [t],
  );

  const translateCategoryName = useCallback(
    (slug: string, fallback: string) => CATEGORY_TRANSLATIONS[slug]?.name[lang] ?? fallback,
    [lang],
  );

  const translateCategoryDesc = useCallback(
    (slug: string, fallback: string) => CATEGORY_TRANSLATIONS[slug]?.description[lang] ?? fallback,
    [lang],
  );

  const translateDistrict = useCallback(
    (district: string) => DISTRICT_TRANSLATIONS[district]?.[lang] ?? district,
    [lang],
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      setLang,
      t,
      pageLabel,
      translateStatus,
      translateCategoryName,
      translateCategoryDesc,
      translateDistrict,
    }),
    [lang, setLang, t, pageLabel, translateStatus, translateCategoryName, translateCategoryDesc, translateDistrict],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within LanguageProvider');
  }
  return ctx;
}
