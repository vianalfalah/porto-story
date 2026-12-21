/// <reference types="vite/client" />
export const colleagues={
 yanagi:{name:'Yanagi',x:-1.46,z:2.98,yaw:.69,scale:1,place:['di kiri dekat jendela','by the windows on the left'],
  id:['Vian, sudah tahu ruang rapat kita di mana?',
   ['Belum, lewat mana?', 'Ikuti lorong tengah sampai ujung. Ruang kaca di kiri itu tempatnya.'],
   ['Rapatnya bahas apa?', 'Demo tampilan baru. Aku penasaran bagaimana hasilnya di layar kecil.'],
   ['Aku cari Wise dulu.', 'Coba lihat di sebelah kanan, dekat sofa.']],
  en:['Vian, do you know where our meeting room is?',
   ['How do I get there?', 'Follow the middle aisle. Look for the glass room on your left.'],
   ['What’s on the agenda?', 'A demo of the new design. I want to see how it looks on a small screen.'],
   ['I’ll find Wise first.', 'Try the right side, near the sofa.']]},
 wise:{name:'Wise',x:2.98,z:2.98,yaw:-.86,scale:1,place:['di kanan dekat sofa','by the sofa on the right'],
  id:['Eh, Vian! Kukira tadi aku lewat depan cermin.',
   ['Rambut kita beda, kok.', 'Iya, sama kacamatanya. Kamu pakai itu di dalam ruangan juga?'],
   ['Lagi nunggu siapa?', 'Yanagi. Katanya hari ini kita kebagian demo pertama.'],
   ['Ikut ngopi?', 'Duluan aja. Dr. MEI juga lagi di sudut kopi.']],
  en:['Hey, Vian! I thought I just walked past a mirror.',
   ['Our hair is different.', 'And the glasses. Do you wear those indoors too?'],
   ['Waiting for someone?', 'Yanagi. Apparently we’re giving the first demo today.'],
   ['Coffee?', 'Go ahead. Dr. MEI is over at the coffee bar.']]},
 mei:{name:'Dr. MEI',x:2.95,z:-2.54,yaw:-.62,scale:1.24,place:['di sudut kopi','at the coffee bar'],
  id:['Aku lagi menguji sesuatu. Mau bantu?',
   ['Eksperimen apa?', 'Berapa lama kopi bisa tetap hangat kalau rapatnya molor.'],
   ['Hasilnya gimana?', 'Kopinya sudah dingin. Rapatnya bahkan belum mulai.'],
   ['Aku ambil cangkir dulu.', 'Ada di rak sebelah mesin kopi. Tolong ambilkan satu lagi, ya.']],
  en:['I’m running a little experiment. Want to help?',
   ['What are you testing?', 'How long coffee stays warm when a meeting runs late.'],
   ['Any results?', 'The coffee’s cold. The meeting hasn’t even started.'],
   ['Let me grab a cup.', 'They’re beside the coffee machine. Bring me one too, please.']]}
,welt:{name:'Welt',x:-3.54,z:3.23,yaw:.84,scale:1,place:['di ujung kiri kantor','on the far left'],
  id:['Vian, boleh lihat sebentar? Di layar ini, tombolnya hampir tak kelihatan.',
   ['Yang di pojok kanan?', 'Nah, itu. Aku baru menemukannya setelah kamu tunjuk.'],
   ['Kalau warnanya diganti?', 'Coba dulu. Nanti kita lihat lagi dari kursi paling belakang.'],
   ['Aku panggil Yanagi, ya.', 'Boleh. Dia tadi sempat mencoba versi ponselnya.']],
  en:['Vian, got a second? I can barely see the button on this screen.',
   ['The one in the top right?', 'That’s it. I only spotted it when you pointed it out.'],
   ['What if we change the color?', 'Let’s try it. Then we can check from the back row.'],
   ['I’ll get Yanagi.', 'Good idea. She tried the mobile version earlier.']]}
} as const
export type Guest=keyof typeof colleagues
export const guests=Object.keys(colleagues) as Guest[]
export const ambientCast=['kafka','alexandrina','moonlit'] as const
export type Actor=Guest|typeof ambientCast[number]
export function hasDialogue(id:Actor):id is Guest{return id in colleagues}
export const lightOffice=matchMedia('(max-width: 760px), (pointer: coarse)').matches
