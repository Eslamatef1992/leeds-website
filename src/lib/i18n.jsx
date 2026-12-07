import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { CUSTOM_HEX } from './swatches';

// Names managed by admins in the dropdown lists (value -> { en, ar }), per list and for any list.
const ATTR = {};
const ATTR_ANY = {};
const fromList = (v, type) => {
  const k = String(v || '').toUpperCase();
  const hit = (type && ATTR[type]?.[k]) || ATTR_ANY[k];
  return hit && (current === 'ar' ? hit.ar || hit.en : hit.en);
};

const STR = {
  en: {
    packaging: 'Packaging', pk_unit: 'Unit', pk_pieces: 'Pieces per box', pk_m2: 'Box coverage', pk_box_kg: 'Box weight',
    pk_pallet_boxes: 'Boxes per pallet', pk_pallet_kg: 'Pallet weight', m2: 'm²', kg: 'kg',
    unit_M2: 'm²', unit_PCS: 'Piece', unit_LM: 'Linear metre', unit_SET: 'Set',
    nav_collection: 'Collection', nav_downloads: 'Downloads', nav_about: 'About', nav_contact: 'Contact',
    hero_eyebrow: 'Leeds Ceramic · Kuwait', hero_title: 'Surfaces shaped by nature',
    hero_sub: 'Large-format porcelain in stone, travertine, concrete and wood effects.',
    explore: 'Explore the collection', visit_showroom: 'Visit our showroom',
    by_effect: 'Explore by effect', find_surface: 'Find your surface', view: 'View', show_tiles: 'Show tiles',
    finder_any: 'Any', selected: 'Selected for you', featured: 'Featured tiles', view_all: 'View all', tiles: 'tiles', tile: 'tile',
    formats_eyebrow: 'Sizes', formats_title: 'From planks to monumental slabs',
    about_title_default: 'About Leeds Ceramic', about_headline: 'Curated porcelain for homes and projects across Kuwait', our_story: 'Our story',
    cta_title: 'Need catalogues or technical sheets?', cta_text: 'Download our latest catalogues, data sheets and certificates.',
    go_downloads: 'Go to downloads', ask_quote: 'Ask for a quotation',
    fx_travertine: 'Vein-cut warmth of Roman stone', fx_stone: 'Quiet, mineral, timeless', fx_crosscut: 'Cloudy textures, open pores',
    fx_concrete: 'Soft urban minimalism', fx_wood: 'Natural planks, zero upkeep',
    collection: 'Collection', porcelain_tiles: 'Porcelain tiles', search_ph: 'Search by name, colour, size, effect or reference…',
    filters: 'Filters', clear_all: 'Clear all', loading: 'Loading…', recommended: 'Recommended', newest: 'Newest', name_az: 'Name A–Z', name_za: 'Name Z–A',
    no_match: 'No tiles match your search', clear_filters: 'Clear filters', apply: 'Show results', sort: 'Sort',
    f_effect: 'Effect', f_size: 'Size', f_color: 'Colour', f_finish: 'Finish', f_roughness: 'Slip resistance', f_model: 'Series', f_body: 'Body type', f_cut: 'Edge',
    home: 'Home', effect_suffix: 'effect', ref: 'Ref', reference: 'Reference', series: 'Series', size: 'Size', colour: 'Colour',
    finish: 'Finish', effect: 'Effect', body: 'Body', edge: 'Edge', thickness: 'Thickness', slip: 'Slip resistance', faces: 'Faces',
    tile_3d: '3D tile', on_floor: 'On the floor', drag_hint: 'Drag to rotate · scroll to zoom', available_sizes: 'Available sizes',
    colours_in_size: 'Colours in this size', downloads: 'Downloads', ask_tile: 'Ask about this tile', in_situ: 'In situ',
    more_series: 'More from the {s} series', may_like: 'You may also like', not_found_tile: 'Tile not found', back_collection: 'Back to collection',
    resources: 'Resources', downloads_lead: 'Catalogues, technical data sheets and certificates for every Leeds Ceramic collection.',
    all: 'All', cat_catalogue: 'Catalogues', cat_technical: 'Technical sheets', cat_certificate: 'Certificates', cat_installation: 'Installation', cat_other: 'Other',
    coming_soon: 'Catalogues are coming soon', coming_soon_text: "Contact us and we'll send you the latest catalogue directly.",
    request_catalogue: 'Request a catalogue', download: 'Download',
    about_us: 'About us', v1: 'Curated selection', v1d: 'Every collection is chosen in person from leading European and regional factories.',
    v2: 'Large formats', v2d: 'From 15×90 planks to 120×280 slabs for seamless floors, walls and facades.',
    v3: 'Technical quality', v3d: 'Full-body porcelain with rated slip resistance, made for Kuwait’s climate.',
    v4: 'Project support', v4d: 'Samples, quantities and technical advice for homes, architects and contractors.',
    visit_title: 'Visit our showroom', visit_text: 'See and touch every surface before you choose.', get_in_touch: 'Get in touch',
    contact: 'Contact', contact_title: 'Let’s talk surfaces', contact_lead: 'Ask for prices, samples or technical advice. We usually reply within one working day.',
    v_image: 'Image', directions: 'Get directions', phone: 'Phone', whatsapp: 'WhatsApp', chat: 'Chat with us', email: 'Email', showroom: 'Showroom', hours: 'Opening hours',
    name_ph: 'Your name *', phone_ph: 'Phone', email_ph: 'Email', subject_ph: 'Subject', msg_ph: 'How can we help? *', msg_tile_ph: 'Quantity (m²), project details…',
    send: 'Send enquiry', sending: 'Sending…', thanks: 'Thank you. Our team will get back to you shortly.',
    explore_f: 'Explore', visit: 'Visit', by_appt: 'Showroom visits by appointment.', book_visit: 'Book a visit', rights: 'All rights reserved.',
    powered: 'Powered by', page_not_found: 'Page not found', go_home: 'Go home', cm: 'cm', mm: 'mm', menu: 'Menu', arr: '→', search: 'Search',
  },
  ar: {
    packaging: 'التعبئة والتغليف', pk_unit: 'الوحدة', pk_pieces: 'عدد القطع في الكرتونة', pk_m2: 'مساحة الكرتونة', pk_box_kg: 'وزن الكرتونة',
    pk_pallet_boxes: 'عدد الكراتين في الطبلية', pk_pallet_kg: 'وزن الطبلية', m2: 'م²', kg: 'كغ',
    unit_M2: 'م²', unit_PCS: 'قطعة', unit_LM: 'متر طولي', unit_SET: 'طقم',
    nav_collection: 'المجموعة', nav_downloads: 'التحميلات', nav_about: 'من نحن', nav_contact: 'تواصل معنا',
    hero_eyebrow: 'ليدز سيراميك · الكويت', hero_title: 'أسطح صاغتها الطبيعة',
    hero_sub: 'بورسلان بمقاسات كبيرة بتأثيرات الحجر والترافرتين والخرسانة والخشب.',
    explore: 'استكشف المجموعة', visit_showroom: 'زر صالة العرض',
    by_effect: 'استكشف حسب التأثير', find_surface: 'اعثر على سطحك', view: 'عرض', show_tiles: 'عرض البلاط',
    finder_any: 'الكل', selected: 'مختارة لك', featured: 'بلاط مميز', view_all: 'عرض الكل', tiles: 'بلاطة', tile: 'بلاطة',
    formats_eyebrow: 'المقاسات', formats_title: 'من الألواح الخشبية إلى الألواح الضخمة',
    about_title_default: 'عن ليدز سيراميك', about_headline: 'بورسلان مختار بعناية للمنازل والمشاريع في الكويت', our_story: 'قصتنا',
    cta_title: 'تحتاج الكتالوجات أو المواصفات الفنية؟', cta_text: 'حمّل أحدث الكتالوجات وأوراق البيانات والشهادات.',
    go_downloads: 'اذهب إلى التحميلات', ask_quote: 'اطلب عرض سعر',
    fx_travertine: 'دفء الحجر الروماني بعروقه المميزة', fx_stone: 'هادئ، معدني، خالد', fx_crosscut: 'ملمس غائم ومسام مفتوحة',
    fx_concrete: 'بساطة عصرية ناعمة', fx_wood: 'ألواح طبيعية بلا صيانة',
    collection: 'المجموعة', porcelain_tiles: 'بلاط البورسلان', search_ph: 'ابحث بالاسم أو اللون أو المقاس أو التأثير أو الرقم المرجعي…',
    filters: 'التصفية', clear_all: 'مسح الكل', loading: 'جارٍ التحميل…', recommended: 'المقترح', newest: 'الأحدث', name_az: 'الاسم أ–ي', name_za: 'الاسم ي–أ',
    no_match: 'لا يوجد بلاط مطابق لبحثك', clear_filters: 'مسح التصفية', apply: 'عرض النتائج', sort: 'الترتيب',
    f_effect: 'التأثير', f_size: 'المقاس', f_color: 'اللون', f_finish: 'التشطيب', f_roughness: 'مقاومة الانزلاق', f_model: 'السلسلة', f_body: 'نوع الجسم', f_cut: 'الحافة',
    home: 'الرئيسية', effect_suffix: 'تأثير', ref: 'مرجع', reference: 'الرقم المرجعي', series: 'السلسلة', size: 'المقاس', colour: 'اللون',
    finish: 'التشطيب', effect: 'التأثير', body: 'الجسم', edge: 'الحافة', thickness: 'السماكة', slip: 'مقاومة الانزلاق', faces: 'عدد الأوجه',
    tile_3d: 'بلاطة ثلاثية الأبعاد', on_floor: 'على الأرضية', drag_hint: 'اسحب للتدوير · مرّر للتكبير', available_sizes: 'المقاسات المتوفرة',
    colours_in_size: 'الألوان في هذا المقاس', downloads: 'التحميلات', ask_tile: 'استفسر عن هذا البلاط', in_situ: 'في الواقع',
    more_series: 'المزيد من سلسلة {s}', may_like: 'قد يعجبك أيضاً', not_found_tile: 'البلاط غير موجود', back_collection: 'العودة إلى المجموعة',
    resources: 'المصادر', downloads_lead: 'الكتالوجات وأوراق البيانات الفنية والشهادات لجميع مجموعات ليدز سيراميك.',
    all: 'الكل', cat_catalogue: 'الكتالوجات', cat_technical: 'المواصفات الفنية', cat_certificate: 'الشهادات', cat_installation: 'التركيب', cat_other: 'أخرى',
    coming_soon: 'الكتالوجات قريباً', coming_soon_text: 'تواصل معنا وسنرسل لك أحدث كتالوج مباشرة.',
    request_catalogue: 'اطلب كتالوج', download: 'تحميل',
    about_us: 'من نحن', v1: 'اختيار دقيق', v1d: 'نختار كل مجموعة بأنفسنا من أفضل المصانع الأوروبية والإقليمية.',
    v2: 'مقاسات كبيرة', v2d: 'من ألواح 15×90 إلى ألواح 120×280 لأرضيات وجدران وواجهات بلا فواصل.',
    v3: 'جودة فنية', v3d: 'بورسلان كامل الجسم بمقاومة انزلاق معتمدة، مناسب لمناخ الكويت.',
    v4: 'دعم المشاريع', v4d: 'عينات وحساب كميات واستشارات فنية للمنازل والمهندسين والمقاولين.',
    visit_title: 'زر صالة العرض', visit_text: 'شاهد وتلمّس كل سطح قبل أن تختار.', get_in_touch: 'تواصل معنا',
    contact: 'تواصل معنا', contact_title: 'لنتحدث عن الأسطح', contact_lead: 'اسأل عن الأسعار أو العينات أو الاستشارات الفنية. نرد عادة خلال يوم عمل واحد.',
    v_image: 'الصورة', directions: 'احصل على الاتجاهات', phone: 'الهاتف', whatsapp: 'واتساب', chat: 'تحدث معنا', email: 'البريد الإلكتروني', showroom: 'صالة العرض', hours: 'ساعات العمل',
    name_ph: 'الاسم *', phone_ph: 'الهاتف', email_ph: 'البريد الإلكتروني', subject_ph: 'الموضوع', msg_ph: 'كيف يمكننا مساعدتك؟ *', msg_tile_ph: 'الكمية (م²)، تفاصيل المشروع…',
    send: 'إرسال الاستفسار', sending: 'جارٍ الإرسال…', thanks: 'شكراً لك. سيتواصل معك فريقنا قريباً.',
    explore_f: 'استكشف', visit: 'زيارة', by_appt: 'زيارة صالة العرض بموعد مسبق.', book_visit: 'احجز زيارة', rights: 'جميع الحقوق محفوظة.',
    powered: 'تطوير', page_not_found: 'الصفحة غير موجودة', go_home: 'الرئيسية', cm: 'سم', mm: 'مم', menu: 'القائمة', arr: '←', search: 'بحث',
  },
};

// Arabic names for catalogue values (effects, colours, finishes…). Series names stay in Latin script.
const VALUES_AR = {
  TRAVERTINE: 'ترافرتين', STONE: 'حجر', 'CROSS CUT': 'قطع عرضي', CONCRETE: 'خرسانة', WOOD: 'خشب', MARBLE: 'رخام', CEMENT: 'أسمنت',
  IVORY: 'عاجي', MIEL: 'عسلي', BEIGE: 'بيج', SAND: 'رملي', BLUE: 'أزرق', BONE: 'عظمي', WHITE: 'أبيض', BLANCO: 'أبيض ناصع', GREIGE: 'رمادي بيج',
  CANVAS: 'كانفاس', LIGHT: 'فاتح', OAK: 'بلوط', TAUPE: 'توب', MOKA: 'موكا', NOGAL: 'جوزي', GREY: 'رمادي', GRAY: 'رمادي', BLACK: 'أسود',
  ANTHRACITE: 'فحمي', CREAM: 'كريمي', BROWN: 'بني',
  MT: 'مطفي', PL: 'لامع', LP: 'نصف لامع', SG: 'شبه لامع', GL: 'لامع جداً',
  PORCELAIN: 'بورسلان', CERAMIC: 'سيراميك', RECT: 'مشطوف (ريكتفايد)',
};
const FINISH_EN = { MT: 'Matt', PL: 'Polished', LP: 'Lappato', SG: 'Semi-gloss', GL: 'Gloss' };

const Ctx = createContext(null);
let current = 'en';

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('leeds_lang') || (navigator.language?.startsWith('ar') ? 'ar' : 'en'));
  current = lang;
  useEffect(() => {
    localStorage.setItem('leeds_lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);
  const [attrsReady, setAttrsReady] = useState(0);
  useEffect(() => {
    api('/attributes').then((lists) => {
      const hex = {};
      for (const [type, rows] of Object.entries(lists || {})) {
        ATTR[type] = {};
        for (const r of rows) {
          const k = String(r.value).toUpperCase();
          ATTR[type][k] = { en: r.label_en, ar: r.label_ar };
          if (!ATTR_ANY[k] && type !== 'model') ATTR_ANY[k] = ATTR[type][k];
          if (r.hex) hex[k] = r.hex;
        }
      }
      Object.assign(CUSTOM_HEX, hex);
      setAttrsReady((n) => n + 1);
    }).catch(() => {});
  }, []);
  const value = useMemo(() => {
    const t = (k, vars) => {
      let s = STR[lang][k] ?? STR.en[k] ?? k;
      if (vars) for (const [a, b] of Object.entries(vars)) s = s.replace(`{${a}}`, b);
      return s;
    };
    // Pick the Arabic version of a settings/product field when available
    const pick = (obj, key) => (lang === 'ar' && obj?.[`${key}_ar`]) || obj?.[key] || '';
    return { lang, setLang, t, pick, isAr: lang === 'ar', attrsReady };
  }, [lang, attrsReady]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);

const title = (s) => String(s || '').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
export const valueLabel = (v, type) => fromList(v, type) || (current === 'ar' && VALUES_AR[String(v || '').toUpperCase()]) || title(v);
export const finishText = (f) => fromList(f, 'finish') || (current === 'ar' ? VALUES_AR[f] : FINISH_EN[f]) || title(f);
export const cutText = (c) => fromList(c, 'cut') || (current === 'ar' ? (VALUES_AR[c] || 'عادي') : ({ RECT: 'Rectified' }[c] || title(c) || 'Standard'));
export const sizeText = (s) => (s ? fromList(s, 'size') || `${s.toLowerCase().replace('x', ' × ')} ${current === 'ar' ? 'سم' : 'cm'}` : '');
