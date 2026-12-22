import React, { createContext, useContext, useState } from 'react';

const translations = {
    bn: {
        brand: 'ScamCheck BD',
        tagline: 'Check • Report • Stay Safe',
        nav_home: 'হোম',
        nav_reports: 'রিপোর্ট দেখুন',
        nav_submit: 'রিপোর্ট করুন',
        nav_categories: 'ক্যাটাগরি',
        nav_blog: 'সতর্কতা ও ব্লগ',
        nav_news: 'সংবাদ',
        nav_about: 'আমাদের সম্পর্কে',
        nav_track: 'ট্র্যাক করুন',
        nav_login: 'লগইন',
        nav_dashboard: 'ড্যাশবোর্ড',
        nav_admin: 'অ্যাডমিন',
        nav_logout: 'লগআউট',
        hero_title: 'লেনদেনের আগে যাচাই করুন, প্রতারণা থেকে বাঁচুন',
        hero_subtitle: 'যে কোনো ব্যক্তি, ফেসবুক পেজ, ওয়েবসাইট, অনলাইন শপ বা ব্যবসার সম্পর্কে রিপোর্ট খুঁজুন এবং নিজের অভিজ্ঞতা শেয়ার করুন।',
        search_placeholder: 'নাম, ফোন নম্বর, ওয়েবসাইট, ফেসবুক পেজ বা দোকান খুঁজুন...',
        search_btn: 'খুঁজুন',
        quick_search: 'দ্রুত খুঁজুন:',
        cta_report: 'রিপোর্ট করুন',
        cta_explore: 'রিপোর্ট দেখুন',
        step1_t: 'খুঁজে দেখুন',
        step1_d: 'লেনদেনের আগে রিপোর্ট আছে কিনা যাচাই করুন',
        step2_t: 'রিপোর্ট করুন',
        step2_d: 'নিজের প্রতারণার অভিজ্ঞতা প্রমাণসহ জমা দিন',
        step3_t: 'সতর্ক থাকুন',
        step3_d: 'নতুন নতুন প্রতারণার কৌশল সম্পর্কে জানুন',
        step4_t: 'কমিউনিটিকে সহায়তা করুন',
        step4_d: 'আপনার তথ্য অন্যদের সুরক্ষিত রাখতে সাহায্য করে',
        popular_categories: 'প্রতারণার ধরন',
        view_all_categories: 'সব ক্যাটাগরি দেখুন',
        recent_reports: 'সাম্প্রতিক রিপোর্ট',
        view_all_reports: 'সব রিপোর্ট দেখুন',
        victim_cta_title: 'আপনারও কি প্রতারণার শিকার হয়েছেন?',
        victim_cta_desc: 'আপনার অভিজ্ঞতা শেয়ার করে অন্যদের সতর্ক করুন। আপনার ব্যক্তিগত পরিচয় গোপন রাখা হবে।',
        report_now: 'এখনই রিপোর্ট করুন',
        community_impact: 'আমাদের কমিউনিটির তথ্য',
        stat_reports: 'প্রকাশিত রিপোর্ট',
        stat_reviewed: 'তথ্য যাচাইকৃত',
        stat_entities: 'নথিভুক্ত এন্টিটি',
        stat_users: 'নিবন্ধিত সদস্য',
        alerts_awareness: 'সতর্কতা ও সচেতনতা',
        view_all_articles: 'সব লেখা দেখুন',
        faq_title: 'সাধারণ জিজ্ঞাসা',
        bottom_cta_title: 'নিরাপদ অনলাইন পরিবেশ গড়তে আজই আমাদের সঙ্গে যুক্ত হন',
        disclaimer_short: 'সতর্কীকরণ: প্রকাশিত রিপোর্টসমূহ কমিউনিটির অভিযোগ ও মডারেটর পর্যালোচনার ওপর ভিত্তি করে প্রদর্শিত হয়; এটি চূড়ান্ত আইনি রায় নয়।',
        newsletter_title: 'সতর্কতা আপডেট পান',
        newsletter_desc: 'নতুন প্রতারণার তথ্য ও সচেতনতা কন্টেন্ট পেতে ইমেইল দিন।',
        email_placeholder: 'আপনার ইমেইল ঠিকানা',
        subscribe_success: 'সফলভাবে সাবস্ক্রাইব করা হয়েছে!',
    },
    en: {
        brand: 'ScamCheck BD',
        tagline: 'Check • Report • Stay Safe',
        nav_home: 'Home',
        nav_reports: 'Explore Reports',
        nav_submit: 'Report a Scam',
        nav_categories: 'Categories',
        nav_blog: 'Alerts & Blog',
        nav_news: 'News',
        nav_about: 'About Us',
        nav_track: 'Track Report',
        nav_login: 'Login',
        nav_dashboard: 'Dashboard',
        nav_admin: 'Admin',
        nav_logout: 'Logout',
        hero_title: 'Stay Alert. Check Before You Trust.',
        hero_subtitle: 'Help prevent scams by reporting suspicious activities and checking community reports on individuals, Facebook pages, websites, and shops.',
        search_placeholder: 'Search phone number, person, website, Facebook page or shop...',
        search_btn: 'Search',
        quick_search: 'Quick search:',
        cta_report: 'Report a Scam',
        cta_explore: 'Explore Reports',
        step1_t: 'Search & Verify',
        step1_d: 'Check if any community report exists before transacting',
        step2_t: 'Submit Report',
        step2_d: 'Share your experience with supporting evidence',
        step3_t: 'Stay Informed',
        step3_d: 'Learn about emerging fraud tactics and prevention',
        step4_t: 'Help Community',
        step4_d: 'Your report helps protect others from similar fraud',
        popular_categories: 'Scam Categories',
        view_all_categories: 'View All Categories',
        recent_reports: 'Recently Reported Cases',
        view_all_reports: 'View All Reports',
        victim_cta_title: 'Have You Experienced a Scam?',
        victim_cta_desc: 'Share your experience to warn others. Your personal identity remains protected.',
        report_now: 'Report Now',
        community_impact: 'Platform Statistics',
        stat_reports: 'Published Reports',
        stat_reviewed: 'Evidence Reviewed',
        stat_entities: 'Tracked Entities',
        stat_users: 'Registered Users',
        alerts_awareness: 'Scam Alerts & Awareness',
        view_all_articles: 'View All Articles',
        faq_title: 'Frequently Asked Questions',
        bottom_cta_title: 'Join Us Today to Build a Safer Digital Bangladesh',
        disclaimer_short: 'Disclaimer: Published reports represent community-submitted allegations and moderation reviews, not legal convictions.',
        newsletter_title: 'Get Scam Alerts',
        newsletter_desc: 'Subscribe to receive the latest scam alerts and safety guides.',
        email_placeholder: 'Your email address',
        subscribe_success: 'Subscribed successfully!',
    },
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
    const [lang, setLang] = useState(() => localStorage.getItem('scamcheck_lang') || 'bn');

    const toggleLang = (next) => {
        const value = next || (lang === 'bn' ? 'en' : 'bn');
        setLang(value);
        localStorage.setItem('scamcheck_lang', value);
    };

    const t = (key) => translations[lang]?.[key] || translations.en[key] || key;

    return (
        <LanguageContext.Provider value={{ lang, toggleLang, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export const useLang = () => useContext(LanguageContext);
