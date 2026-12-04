const API = "https://api.alquran.cloud/v1";
const $ = (s) => document.querySelector(s);
const state = { lang: localStorage.getItem("rattil-lang") || "ar", surahs: [], current: null, ayahs: [], bookmarks: JSON.parse(localStorage.getItem("rattil-bookmarks") || "[]"), last: JSON.parse(localStorage.getItem("rattil-last") || "null"), tab: "surahs", tasbeeh: 0 };
const reciters = {
  "ar.alafasy": "مشاري العفاسي",
  "ar.abdulbasitmurattal": "عبد الباسط عبد الصمد",
  "ar.husary": "محمود خليل الحصري",
  "ar.minshawi": "محمد صديق المنشاوي"
};
const words = {
 ar:{welcome:"السَّلَامُ عَلَيْكُمْ",heroTitle:"اجعل للقرآن<br>نصيبًا من يومك",heroSub:"اقرأ، استمع، وتدبّر في أجواء هادئة.",continue:"تابع القراءة",surahs:"سورة",juz:"جزء",ayahs:"آية",discover:"اكتشف",quranTitle:"القرآن الكريم","114surahs":"114 سورة",searchPlaceholder:"ابحث عن سورة...",surahsTab:"السور",bookmarksTab:"المحفوظات",azkarTab:"الأذكار",tasbeehTab:"السبحة",loading:"جارٍ تحميل السور...",back:"رجوع",nowReading:"أنت تقرأ الآن",reciter:"القارئ",listen:"استمع للسورة",showTranslation:"عرض الترجمة الإنجليزية",showTafsir:"عرض تفسير الميسر",footer:"اللهم اجعل القرآن ربيع قلوبنا ونور صدورنا",dailyVerse:"آية اليوم",featureRead:"تدبّر واقرأ",featureReadSub:"وردك اليومي بين يديك",featureListen:"أنصت بقلبك",featureListenSub:"تلاوات بأصوات مختلفة",featureRemember:"اذكر الله",featureRememberSub:"أذكار وسبحة يومية",meccan:"مكية",medinan:"مدنية",ayahCount:"آية",saved:"تم حفظ العلامة",removed:"تم إلغاء الحفظ",noBookmarks:"لا توجد آيات محفوظة حتى الآن.",error:"تعذّر تحميل البيانات. تأكد من اتصال الإنترنت وحاول مرة أخرى.",tafsirUnavailable:"التفسير غير متاح حاليًا لهذه الآية.",play:"تشغيل",remove:"إزالة",morning:"أذكار الصباح",evening:"أذكار المساء",tasbeehTitle:"سبحة إلكترونية",tap:"اضغط للتسبيح",reset:"تصفير العداد",count:"عدد التسبيحات",azkarIntro:"أذكار مختارة لتبدأ بها يومك وتختمه.",continueNone:"ابدأ القراءة من سورة الفاتحة"},
 en:{welcome:"PEACE BE UPON YOU",heroTitle:"Make the Quran<br>part of your day",heroSub:"Read, listen and reflect in a peaceful space.",continue:"Continue reading",surahs:"Surahs",juz:"Juz",ayahs:"Ayahs",discover:"DISCOVER",quranTitle:"The Holy Quran","114surahs":"114 Surahs",searchPlaceholder:"Search for a surah...",surahsTab:"Surahs",bookmarksTab:"Bookmarks",azkarTab:"Adhkar",tasbeehTab:"Tasbeeh",loading:"Loading surahs...",back:"Back",nowReading:"NOW READING",reciter:"Reciter",listen:"Listen to surah",showTranslation:"Show English translation",showTafsir:"Show Tafsir Al-Muyassar",footer:"O Allah, make the Quran the spring of our hearts and the light of our chests.",dailyVerse:"VERSE OF THE DAY",featureRead:"Read & Reflect",featureReadSub:"Your daily Quran reading",featureListen:"Listen with heart",featureListenSub:"Recitations by different voices",featureRemember:"Remember Allah",featureRememberSub:"Daily adhkar and tasbeeh",meccan:"Meccan",medinan:"Medinan",ayahCount:"ayahs",saved:"Bookmark saved",removed:"Bookmark removed",noBookmarks:"You have no saved ayahs yet.",error:"Could not load data. Check your internet connection and try again.",tafsirUnavailable:"Tafsir is currently unavailable for this ayah.",play:"Play",remove:"Remove",morning:"Morning Adhkar",evening:"Evening Adhkar",tasbeehTitle:"Digital Tasbeeh",tap:"Tap to count",reset:"Reset counter",count:"Total",azkarIntro:"Selected remembrances to begin and end your day.",continueNone:"Start reading from Al-Fatiha"}
};
function t(k){return words[state.lang][k] || k}
function applyLanguage(){
 document.documentElement.lang=state.lang; document.documentElement.dir=state.lang==="ar"?"rtl":"ltr";
 document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;el.innerHTML=t(k)});
 document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>el.placeholder=t(el.dataset.i18nPlaceholder));
 $("#langBtn").textContent=state.lang==="ar"?"EN":"عربي";
 renderSurahs(); if(state.current) renderAyahs();
}
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200)}
async function api(path){const r=await fetch(`${API}${path}`);if(!r.ok)throw new Error("API "+r.status);const j=await r.json();if(j.code!==200)throw new Error(j.status);return j.data}
async function init(){
 applyLanguage();
 try{state.surahs=await api("/surah");renderSurahs()}
 catch(e){$("#surahList").innerHTML=`<div class="empty">${t("error")}</div>`}
 renderBookmarks(); setupEvents();
}
function renderSurahs(filter=""){
 const list=$("#surahList");if(!state.surahs.length)return;
 const q=filter.trim().toLowerCase();
 const rows=state.surahs.filter(s=>!q||s.name.includes(q)||s.englishName.toLowerCase().includes(q)||String(s.number)===q);
 list.innerHTML=rows.length?rows.map(s=>`<button class="surah-card" data-surah="${s.number}">
 <span class="surah-number"><span>${s.number}</span></span>
 <span class="surah-info"><strong>${state.lang==="ar"?s.name:s.englishName}</strong><small>${state.lang==="ar"?s.englishName:s.name} · ${s.numberOfAyahs} ${t("ayahCount")} · ${s.revelationType==="Meccan"?t("meccan"):t("medinan")}</small></span>
 <span class="surah-ar">${state.lang==="ar"?s.englishNameTranslation:"۞"}</span></button>`).join(""):`<div class="empty">${t("error")}</div>`;
 list.querySelectorAll("[data-surah]").forEach(b=>b.addEventListener("click",()=>openSurah(+b.dataset.surah)));
}
async function openSurah(num){
 const surah=state.surahs.find(s=>s.number===num);if(!surah)return;
 state.current=surah;$("#reader").classList.remove("hidden");$("#surahList").classList.add("hidden");$("#bookmarkList").classList.add("hidden");$("#azkarPanel").classList.add("hidden");$("#tasbeehPanel").classList.add("hidden");$(".tabs").classList.add("hidden");$(".search-wrap").classList.add("hidden");$(".section-heading").classList.add("hidden");
 $("#readerSurahName").textContent=state.lang==="ar"?surah.name:surah.englishName;
 $("#readerMeta").textContent=`${surah.englishName} · ${surah.numberOfAyahs} ${t("ayahCount")}`;
 $("#bismillah").classList.toggle("hidden",num===1||num===9);
 state.last={number:num,ayah:1};localStorage.setItem("rattil-last",JSON.stringify(state.last));
 $("#readerBookmark").textContent=state.bookmarks.some(b=>b.surah===num&&b.ayah===1)?"★":"☆";
 $("#ayahList").innerHTML=`<div class="loading"><span class="spinner"></span>${t("loading")}</div>`;
 try{
  const [ar,en]=await Promise.all([api(`/surah/${num}/quran-uthmani`),api(`/surah/${num}/en.sahih`)]);
  let tafsir=[];try{tafsir=await api(`/surah/${num}/ar.muyassar`)}catch(e){}
  state.ayahs=ar.ayahs.map((a,i)=>({ ...a, translation:en.ayahs[i]?.text||"", tafsir:tafsir.ayahs?.[i]?.text||"" }));
  renderAyahs();
 }catch(e){$("#ayahList").innerHTML=`<div class="empty">${t("error")}</div>`}
 $("#reader").scrollIntoView({behavior:"smooth",block:"start"});
}
function renderAyahs(){
 const list=$("#ayahList");if(!state.ayahs.length)return;
 const showEn=$("#showTranslation").checked,showTaf=$("#showTafsir").checked;
 list.innerHTML=state.ayahs.map(a=>`<article class="ayah-card" id="ayah-${a.numberInSurah}">
 <div class="ayah-top"><span>${state.current.number} : ${a.numberInSurah}</span><div class="ayah-actions"><button class="tiny-btn" data-save="${a.numberInSurah}">${state.bookmarks.some(b=>b.surah===state.current.number&&b.ayah===a.numberInSurah)?"★":"☆"}</button><button class="tiny-btn" data-play="${a.number}">▶</button></div></div>
 <p class="arabic-text">${a.text} <span style="color:var(--gold)">۞${toArabicDigits(a.numberInSurah)}</span></p>
 ${showEn?`<div class="translation">${escapeHtml(a.translation)}</div>`:""}
 ${showTaf?`<div class="tafsir"><strong>${state.lang==="ar"?"التفسير الميسر":"Tafsir Al-Muyassar"}:</strong> ${a.tafsir?escapeHtml(a.tafsir):t("tafsirUnavailable")}</div>`:""}
 </article>`).join("");
 list.querySelectorAll("[data-save]").forEach(b=>b.addEventListener("click",()=>toggleBookmark(state.current.number,+b.dataset.save)));
 list.querySelectorAll("[data-play]").forEach(b=>b.addEventListener("click",()=>playAyah(+b.dataset.play)));
}
function toArabicDigits(n){return String(n).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d])}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toggleBookmark(surah,ayah){
 const idx=state.bookmarks.findIndex(b=>b.surah===surah&&b.ayah===ayah);
 if(idx>=0){state.bookmarks.splice(idx,1);toast(t("removed"))}else{state.bookmarks.push({surah,ayah});toast(t("saved"))}
 localStorage.setItem("rattil-bookmarks",JSON.stringify(state.bookmarks));renderAyahs();renderBookmarks();
}
function renderBookmarks(){
 const box=$("#bookmarkList");
 if(!state.bookmarks.length){box.innerHTML=`<div class="empty">${t("noBookmarks")}</div>`;return}
 box.innerHTML=state.bookmarks.map(b=>{const s=state.surahs.find(x=>x.number===b.surah);return `<button class="surah-card" data-open="${b.surah}" data-ayah="${b.ayah}"><span class="surah-number"><span>${b.surah}</span></span><span class="surah-info"><strong>${s?(state.lang==="ar"?s.name:s.englishName):b.surah}</strong><small>${state.lang==="ar"?"الآية":"Ayah"} ${b.ayah}</small></span><span class="surah-ar">★</span></button>`}).join("");
 box.querySelectorAll("[data-open]").forEach(b=>b.addEventListener("click",async()=>{await openSurah(+b.dataset.open);setTimeout(()=>document.getElementById(`ayah-${b.dataset.ayah}`)?.scrollIntoView({behavior:"smooth"}),500)}));
}
function switchTab(tab){
 state.tab=tab;document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));
 $("#reader").classList.add("hidden");$(".tabs").classList.remove("hidden");$(".search-wrap").classList.remove("hidden");$(".section-heading").classList.remove("hidden");
 $("#surahList").classList.toggle("hidden",tab!=="surahs");$("#bookmarkList").classList.toggle("hidden",tab!=="bookmarks");$("#azkarPanel").classList.toggle("hidden",tab!=="azkar");$("#tasbeehPanel").classList.toggle("hidden",tab!=="tasbeeh");
 $(".search-wrap").classList.toggle("hidden",tab!=="surahs");$(".section-heading").classList.toggle("hidden",tab!=="surahs");
 if(tab==="azkar")renderAzkar();if(tab==="tasbeeh")renderTasbeeh();
}
const azkar=[
 {title:"أذكار الصباح",items:["أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ.","اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ.","رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا." ]},
 {title:"أذكار المساء",items:["أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ.","اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ.","رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا."]}
];
function renderAzkar(){
 $("#azkarPanel").innerHTML=`<p class="section-note">${t("azkarIntro")}</p>`+azkar.map(g=>`<div class="panel-card"><h3>${g.title}</h3>${g.items.map(x=>`<p>${x}</p>`).join("")}</div>`).join("");
}
function renderTasbeeh(){
 $("#tasbeehPanel").innerHTML=`<div class="tasbeeh-box"><span class="eyebrow">${t("tasbeehTitle")}</span><div class="tasbeeh-count" id="tasbeehCount">${state.tasbeeh}</div><button class="tasbeeh-tap" id="tasbeehTap">${t("tap")}</button><div><button class="secondary-btn" id="tasbeehReset">${t("reset")}</button></div></div>`;
 $("#tasbeehTap").onclick=()=>{$("#tasbeehCount").textContent=++state.tasbeeh};
 $("#tasbeehReset").onclick=()=>{state.tasbeeh=0;$("#tasbeehCount").textContent=0};
}
function playAyah(globalNum){const edition=$("#reciterSelect").value;const audio=$("#audioPlayer");audio.src=`https://cdn.islamic.network/quran/audio/128/${edition}/${globalNum}.mp3`;audio.play().catch(()=>toast(t("error")))}
function setupEvents(){
 $("#langBtn").onclick=()=>{state.lang=state.lang==="ar"?"en":"ar";localStorage.setItem("rattil-lang",state.lang);applyLanguage();renderBookmarks();if(state.current){$("#readerSurahName").textContent=state.lang==="ar"?state.current.name:state.current.englishName;$("#readerMeta").textContent=`${state.current.englishName} · ${state.current.numberOfAyahs} ${t("ayahCount")}`}};
 $("#themeBtn").onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("rattil-dark",document.body.classList.contains("dark"));$("#themeBtn").textContent=document.body.classList.contains("dark")?"☀":"☾"};
 if(localStorage.getItem("rattil-dark")==="true"){document.body.classList.add("dark");$("#themeBtn").textContent="☀"}
 $("#searchInput").oninput=e=>renderSurahs(e.target.value);
 document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
 $("#backBtn").onclick=()=>switchTab("surahs");
 $("#continueBtn").onclick=()=>openSurah(state.last?.number||1);
 $("#readerBookmark").onclick=()=>toggleBookmark(state.current.number,1);
 $("#listenBtn").onclick=()=>{const edition=$("#reciterSelect").value;const audio=$("#audioPlayer");audio.src=`https://cdn.islamic.network/quran/audio-surah/128/${edition}/${state.current.number}.mp3`;audio.play().catch(()=>toast(t("error")))};
 $("#showTranslation").onchange=renderAyahs;$("#showTafsir").onchange=renderAyahs;
}
init();