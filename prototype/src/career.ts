export type Language='id'|'en'
export function floorLabel(lang:Language,n:number){
 return (lang==='id'?'Lantai ':'Floor ')+String(n).padStart(2,'0')
}
export const school=[
 {title:'SD',years:'2006–2012',id:2,words:['FIRST','LESSON'],
  idText:{words:['PELAJARAN','PERTAMA'],copy:'Seperti kebanyakan anak seusiaku, aku bersekolah di SD dekat rumah.',action:'Tendang bola',item:'Bola kaki'},
  enText:{copy:'Like most kids, I went to a primary school close to home.',action:'Kick the ball',item:'Soccer ball'}},
 {title:'SMP',years:'2012–2015',id:4,words:['DORM','SCHOOL'],
  idText:{words:['ASRAMA','SEKOLAH'],copy:'Saat masuk SMP, aku pindah ke asrama. Jauh dari keluarga, aku belajar banyak hal baru dan mulai hidup mandiri. Setelah lulus, aku melanjutkan ke SMK.',action:'Bunyikan bel',item:'Bel asrama'},
  enText:{copy:'I moved into a dorm for middle school. Away from my family, I learned new things and how to look after myself. After graduation, I went on to vocational school.',action:'Ring the bell',item:'Dorm bell'}},
 {title:'SMK',years:'2015–2018',id:0,words:['VOCATIONAL','SCHOOL'],
  idText:{words:['SEKOLAH','KEJURUAN'],copy:'Biaya masuk jurusan Teknik Komputer terlalu mahal buatku. Aku memilih Teknik Sepeda Motor di SMK dekat rumah dan tetap belajar komputer sendiri.',action:'Ke pasar kaget',item:''},
  enText:{copy:'I wanted to study computer engineering but couldn’t afford the fees. I studied motorcycle mechanics near home and kept learning about computers on my own.',action:'Go to the market',item:''}}
]
// Bagian sekolah menempati satu rentang scroll dengan empat titik singgah.
export const stops=[0,1,2,2.5,3,3.5,4,4,5,6,7,8,9,10,11]
export const position=(p:number)=>p<=2?p:p>=4?p+2:2+(p-2)*2
export const campusFill=.44
export const college=[
 {year:2018,
  id:{words:['HARI','PERTAMA'],copy:'Setelah lulus SMK, aku memilih kampus yang biayanya lebih terjangkau. Akhirnya aku bisa kuliah di jurusan Teknik Informatika.',action:'Masuk kelas'},
  en:{words:['FIRST','DAY'],copy:'After vocational school, I chose a college I could afford. I finally got to study computer science.',action:'Enter the classroom'}},
 {year:2018,
  id:{words:['SEMESTER','SATU'],copy:'Di semester pertama, aku sering duduk sendiri di pojok kelas. Sesekali aku jualan pulsa ke teman sekelas, seperti waktu SMK.',action:'Gabung dengan teman'},
  en:{words:['FIRST','SEMESTER'],copy:'In my first semester, I often sat alone in a corner. I sold phone credit to classmates, just like I did in vocational school.',action:'Join my classmates'}},
 {year:2019,
  id:{words:['TEMAN','KELAS'],copy:'Semester berikutnya, aku mulai akrab dengan beberapa teman sekelas. Sampai sekarang kami masih sering berkabar.',action:'Ke tahun kedua'},
  en:{words:['NEW','FRIENDS'],copy:'The next semester, I got to know a few of my classmates. We still keep in touch.',action:'Start the second year'}},
 {year:2020,
  id:{words:['KELAS','DARING'],copy:'Di tahun kedua kuliah, pandemi membuat kami harus belajar dari rumah. Sekarang aku cuma bisa bertemu teman sekelas lewat layar.',action:'Selesai kelas'},
  en:{words:['ONLINE','CLASS'],copy:'The pandemic hit during my second year. We started studying from home, and I only saw my classmates on screen.',action:'Leave the call'}},
 {year:2020,
  id:{words:['PASAR','TUTUP'],copy:'Saat pasar kaget tutup karena pandemi, aku dan Ibu tak bisa lagi berjualan. Ayah juga harus berhenti mengajar les privat.',action:'Lanjutkan cerita'},
  en:{words:['MARKET','CLOSED'],copy:'When the weekend market closed during the pandemic, Mom and I had to shut our stall. Dad had to stop tutoring, too.',action:'Continue'}},
 {year:2020,
  id:{words:['MASA','SULIT'],copy:'Penghasilan keluarga turun drastis. Berbulan-bulan aku mengalami depresi. Aku ingin membantu, tapi nggak tahu harus mulai dari mana.',action:'Lanjutkan cerita'},
  en:{words:['HARD','TIMES'],copy:'Our family income dropped sharply. I struggled with depression for months. I wanted to help, but I didn’t know where to start.',action:'Continue'}},
 {year:2020,
  id:{words:['PESAN','BARU'],copy:'Seorang teman mengajakku ikut bootcamp pemrograman. Aku memutuskan untuk mencoba.',action:'Coba daftar'},
  en:{words:['NEW','MESSAGE'],copy:'A friend sent me a message about a coding bootcamp. I decided to give it a try.',action:'Apply now'}}
]
export const invitation={
 id:['Vian, ada bootcamp coding nih.','Mau coba daftar?'],
 en:['Vian, I found a coding bootcamp.','Want to apply?']
}
