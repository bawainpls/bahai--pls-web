
(function(){
'use strict';

/* ---------- helpers ---------- */
const KEY='bawain-pls-proto-v1';
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=(n,l)=>String(n).padStart(l,'0');
const num=v=>{const n=parseFloat(String(v==null?'':v).replace(',','.'));return isFinite(n)?n:0;};
const digits=s=>String(s||'').replace(/\D/g,'');
const tok32=()=>{const a=new Uint8Array(16);crypto.getRandomValues(a);return Array.from(a).map(x=>x.toString(16).padStart(2,'0')).join('');};
function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1,2)+'-'+pad(d.getDate(),2);}
function todayISO(){return iso(new Date());}
function addDays(d,n){const x=new Date(d);x.setDate(x.getDate()+n);return x;}
const fmtRp=n=>(n<0?'-':'')+'Rp '+Math.abs(Math.round(n)).toLocaleString('id-ID');
const fmtY=n=>'¥'+Number(n).toLocaleString('id-ID',{maximumFractionDigits:2});
const fmtDate=s=>s?new Date(s+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}):'—';
const fmtDT=t=>new Date(t).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
function ago(t){const m=Math.round((Date.now()-new Date(t).getTime())/60000);if(m<1)return 'baru saja';if(m<60)return m+' menit lalu';const h=Math.round(m/60);if(h<24)return h+' jam lalu';const d=Math.round(h/24);if(d<30)return d+' hari lalu';return fmtDT(t);}
const uid=()=>'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const initials=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
function waLink(wa,text){let d=digits(wa);if(d.startsWith('0'))d='62'+d.slice(1);return 'https://wa.me/'+d+(text?'?text='+encodeURIComponent(text):'');}

const IC={
 home:'<path d="M3.5 11 12 3.5l8.5 7.5"/><path d="M5.5 9.8V20h13V9.8"/><path d="M10 20v-5h4v5"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14.3c2.2.6 3.5 2.6 3.5 5.7"/>',
 orders:'<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V3h6v1"/><path d="M9 10h6M9 14h6M9 18h3"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 card:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h3"/>',
 cart:'<path d="M3 4h2.5l2 11h10l2-8H7"/><circle cx="9.5" cy="19" r="1.3"/><circle cx="16.5" cy="19" r="1.3"/>',
 box:'<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="m3.5 7.5 8.5 4.5 8.5-4.5M12 12v9"/>',
 truck:'<path d="M2 6h11v10H2zM13 9h4l3 3v4h-7"/><circle cx="6.5" cy="17.5" r="1.6"/><circle cx="16.5" cy="17.5" r="1.6"/>',
 chart:'<path d="M4 20V5M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
 bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
 check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
 file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
 star:'<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>',
 lock:'<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 chev:'<path d="m9 6 6 6-6 6"/>',
 panel:'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15"/>',
 link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
 user:'<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c.6-3.7 3.6-5.8 7.5-5.8s6.9 2.1 7.5 5.8"/>',
 wallet:'<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3"/><rect x="4" y="8" width="16" height="11" rx="3"/><circle cx="16" cy="13.5" r="1"/>',
 chat:'<path d="M4 5.5h16v10H10l-4.5 4v-4H4z"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M6 18l2.1-2.1M15.9 8.1 18 6"/>'
};
const ic=(n,s)=>'<svg class="ic" width="'+(s||18)+'" height="'+(s||18)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[n]+'</svg>';
const LOGO='data:image/webp;base64,UklGRtghAABXRUJQVlA4WAoAAAAQAAAAnwAAnwAAQUxQSAsGAAABDsrStieWm9Nyzy5ohlmZaT3xDYSZmTMrl3d2YMew86zDWaZyA66pMHNyD8xMA2e6qqXu06db+quy+6Rf+hURENxIUiQVbGZnV8Ph4AswoKtSCmhff+SiR59c/OSjr6s1rt1zDrIY00VH1kN7UYqCe87m1zp77gMvv/9D1dmRJJw729imY4rXfVctfPxPZfjaqowB3zQPQKSxjfjxwlW6q3BG8Ou0cuD4K39UtY9X9Degs3uRCK49vRIOmFt2oD4BOBjeXa2YZaW9dprSaGwyHD8IICn72Rm3LcaKubWvpy5mjjmdoYndbP+DX7Yr/QtfPrhfE3vZ4ef+q3i1qQwhCHPGYTtJYbClipvKcALzkkEKy6ycwCwhpVWjCmx+pIVZQh6JKJRN6l1fN5k9JEdrRMXYe6riFYNZRCLzqQzFdqjHfmsw60gQC8RCDHWVrXQxxNIPWwZc91OLaqX4E0YYsipBTrao1oq5RBpwjm3vtPy3sFYUxrbBphDMfcORrffIPgwUM6O7/mgrs7sqRcwMcpyfZx6zEw5m3/95gFfIlTiSzBDOI+X75k9NnN/66UNN++WhWq6c8uUq9El9WecKO+aRA8T3t1A2uWs097aOYJ7jmnvmI89DesrbjdkcDOHcSyjM/T1G5aQDYW6kps9i8/eVo8kMluinDZ/Se9UqO+vC76Xkpy06WS/osEfOU9YkXKPT7bgGaaqiXb+M19w2jxymqUl4pVnkcs0rU0DCUVNzXTraORTCH6bmupTCSHVEbmgESCp11G43NQqk3Ekq1Ppvx6DBgG9F+S74mKnRIOUOoPy+peYYCoYs7SvUZHxRIx2QsG4y/qeRDsg1dEJioBNSAx2QLlDYmddqJAV83okWSHhIIzWAFij8ad9xjcQAp1h400rcqJEeSCgbPfwaTfaa4kb13hVDI0eKGcpsn6hWKLLIJyBm+wPdpqiZFZvtJZLazH7JaJa4T7dpamYIauF13aapiVopsP23iqoGh+0oSlylkSrwKGdGCxypssgeM4o/qcZUGVjqSWf/1j1UdQQBztdIF+QR7uVIl0VOwEt0jWQWfgkzH9HWCDNn/6Qr6Sr8KZ6zVCdhsRQvZdqML32UhTITTo9TZ1jkMWUGzl9QZ/E96uy9r6kblpk89/Tl/17//1tC33GBvuMqfecl9J3X0XdeTN91BX3XZfRd19J3X4C++yrk3Zei774egfdF6buvTN99efqea9D3XIi+52rEPZek8Lkufc/FqXuvgMD3Muh7r4W894Loe6+KvvfSqHyvDwo7/1sjBrzPO3V1C7xIDQgnjS1Q7MtjUsAj7ytqnAQE4WSgBycDOTgRlugAjyUDJ8JjdIBwnoyAV+u/HRNxAQl8K8qP0AFup+L0LnLW2CXUKzRIwq+obgnGrj8oGOKRgnlE7SQdpUCKfFRrnaOWCNCmSKgi/OK65JFDUWtTwDWuS5GvmQYBlDjpdkTOEExlPqX3XK4Rfi8lj+lc+c3fu3sfEixRF00bmPt77GgAYW7UyClrbq9WnZzcC2dd1EvM84qD4SPP95TATD35snu2XGXMjHqyQvCUe+tFDhCP3kIhuEaX61R19hcJwanJvHBAMrJPmitxZlEI5wbvl85X7EiA2U/iva1z1x9uHGKFU6wXGsJLzH3jwoqRfYAAA8W2d6yf3gtj22AJrINktrtKmHOJhOFcAdf9ZPFB1kf+CfqLG9ILwd5T1orCHDNKj4FdgGO/1aKVahCgxPCuWIvWER8NVTXKLBDv+rqy6j+IF+YcW1QbxAKbH1nSxB629EhE0VCtEQ8/ZxBLGA5r1S4vUguxhKUC1rkyyH81GU7wUrNsMGOUnWT/g1/qg/UQgpfIzF8+uL/J7CVn3La4Ygr9KzGnM5rMboKDx9/VRzLpqctLNDYZjh+Ewaz3InkAB8IrfxgntStT/Rl4kQiuPb0SDjS27IYr42A9e9XCx/+0fAPGQMsqHkDLtyt+vHDVrHEK0ah3RmDornMfePn9H7p/IEk4d7a5TfecpXHOs/7IRY8+ufjJR19XawbnHGQxpouOrAeMeQdVAABWUDggphsAAHBdAJ0BKqAAoAA+TR6MRCKhoRha7xQoBMSyAGT8LXY/xyRT8k9pft+FzwZ5f3RXnV/5Hqe/VXsAfr155fqt8w37RfuN7zP/O9S/+N/2HsAf13/gdZR6B37M+nH+6/wk/3L/velf///YA//+wo/4vzu+Kv7PxF8sHt/3E9jbHX1lamvy/79/vP8D7XP53/f+Bvyv1Bfy3+gf6vxN9kHuX+l9AL3a+of7v+9+vl8t/0vQ77H+wB+r3/O43bzj6ZvsF/oP9x/9v+R9jn/x/2Hn9+pv/b7h389/s//d/xXtteyP90v//7s37Sf/93SnTmv7491/8Psh66sYtllV7Ygcp5DdP/q0e1coUncF6Xym61/vLw94rYiVA21+xnWXUpH1XHhh83xV1yw+9vCfxMUb+ILDTNM2NILYh7el5jYYYDMMnniHtgY8jhM7L5QjXsmfSpLYRDSpXC3V2KVDhvmgMRakH/2x0aF7VYbgbjbJQh1UKU8eHptgGyijkTPOzxBlWx1ZVRs7KOq2ZlkWG0Jfb/y7JW6E7wtNUETDukLpsLisjYKn+JmO06Lc2g2zOjE3WMF+Z/W/vz51oO+0g+OKh6Fl38cOqP/+bKtHpWz8j61/G5Nnn5mrd8j8EdZ+YINmpwS2vHTpzcX5uNUQXx6qN4AY3KN5T4zpW+rjG1T/ioXtTQy6trPvgFd0HochQX1555r8IwpbzLBdHe9wNKV/o68BgiVZxftctimzfck1lS3kj1utnNU7xSYXtR0mdqXHevXv8uJnQP+QsQ18JY2EK4IpecZRwR6eRjWfXw9oCjX6AOzIZBXkoRxdFRipDHcecOlEIJJnW1xYWUlKJwCCxXmY383SUb8CJr1vSx5gHruqlmEOjeZ2CgUGZQNq1ATlGZD9tIyD3SmOitwaX44vnx8Ro6Yzi5t1r4mQ7gAcoRBbf9u5jRqK20V6u3AOuOqGB7Hp3//ha9MKz0JEK+33fEYyosMrP7rcfIR5KBnA+o7ZsG1eQAD+/vYoA2EocYKbuk4JFqkRdkCrRHLvZZBrHsDBaXJ347cPU8eyo5Xf68IGFF7X5JnsHBmoC4YBbhVn7wEhuLx1QwTq9PloADcHiTbo6la+JH1ldVXuKQ9dL/32Y46Qu/0ezW/YuJVGA1RS/v51B0r2Gyy5kOtPy9l2K0xRZ1avE2+VQ7KGTwvVx06QlndRpbU72z6I3ZQJ0YPf3sdPRcao1s9lcBfW2W63OIwGtkln4jESwO6gKFdCQthPkY9LDf5EyJsIco1vEvx4Vk/IVHTLKdHMb/Pz4khVN86kReh3pJ/hyjXcyFyz6Oc8hbx/KfkKd9co8sjSsuMybZKBsQq9QljQBSBB2sLKOReNUAORIwVfzbItvT+XYDjQdQdybmzMdkx2D9jEKIkClQRSmC/GLc7SL6L5Q0fdldCatYvho273YpMxAA8f1Ost2XkHvogpbQCVw5iKNQcHQcUDv2t0sEpPBXbfYhLrQi6Ifrgo0besBqWQuvGP7k+tT10z/EVR81bvOJF9TpEmD4FEdAULydLo6J9zR4diwXzx+NKZpWKjER3gtPCy/7bEyRevC0Bm9PCBWixABpfygv1YD6pMtjPkxg5di8+LWvPNSnIWtSZhU+jULbTSuqySa+vKayUuxua41NCb64qEYuplqYGKgBE2WUm/UCIb+BDh1iHtRteivmqdTxf0jGObRKFoFNxSJQQB2EtJxku6mt/OGajU1MirXCwjEaa8w3OyCFE0hloIVZ0+rMX1CtmxE6Y/KAmK1lRcbJC4XaUxHEvPoIVeiQnJa2dkemxa1SGwGvhlcbg+5tMXh6qmKuhkzrMCLSdG0bnOGBQPokEkP0W0KtOPQTk0A73GDpQVW/Q2GO2Sv/4XS16EueSEU1sJkP/Rj9rYUqm3JsVpB3HAI+US4xDKIvTNqAZgtDhN5vwpgWjU/lvBCj06x8m20dwvzGaC1PTEqC1cMUuRdiGnyf0DiyK3ADwJ9U7+MGTzKO/BavRLxBhTURZKqcMlxEvywekTQw6nEaA1G6SOM/xANDpx9MwUw5UAF7nxBd/eBdCK32YsTEDkyWak8wNm0jLu09RKNvz/8TvHQAR58revvLRwU06OZD8PnFTEmqEKVN2AxuJYjCILjQhh6vKweg2WqnvG4Tx6dG0wStMnTN+Wb/ekyp2xcXmSLu62Y1vgfAqsXjwatyunJyN03NJnTB30wW0rLQLPooJTBUvejzEes62K/69PKVKMpIhc1oufjVSOawtHCpg9PcUBdgDYqaXdgfM7/TkpRiXNKUv8LAE6kPJooTy1vgsVQs1MDjWYCUOrC2MaihWv5/huKrtAx4Q77swBzrOAgW/YM+oeawf6reD3Q7gUzY+uKRt4GJ7OyyvFanrUpHmwZAkQNsVDl8af2vNthevcvZ9dziqRn/elCu7z8R8BGLmB61CoyIe6pC0nva5q588UK1FgrS7V84++IqIpT9XYaJx47KIrERMGFU3esDNEi9RVL0dstN34VPuKF2ACXQoxKducGaEXr3s0BdX+Cfyl4n1Mz7uh8xbcE3OwB8J6C11GaSja5oDC4Bu6s5CtZLQ2InsbPOZioomYMXBs5KmxT4JBZzUJR8cgYHi1uyw+EmiFf5oWjLQjHdS7S6r7Wh3LxhcJ9a/8S0PMh89QoVcrRbWrB5rMUEXH0Df1Pssdx2g5+jDc1IjxIbcjGukF/e9sxTwgngkK6/Qr0P5vtYIFCN0DjbmSL/Ibh67Ix5LdZivBjxlkCyO3b4sL1Men3CQBq0E1HSbz8OOuHEFhTzfAuDxMSc0LdWvi1JxLOxmJO+7KvjruGfbqQv/P+T4WBMiENBWBoCTXldnvURVg2zh9m4zwtCyB92oetVXpzqk4DXhmwr9CCr62Nlw7Vb9NztmQuFui+V1UAbJG+ntV6lm9NXK7flkcJJJGhA5PvXeblJTg9Yv26mMW3hrWCI9jV/NrIHlPz6cmDPEuLnqhLq+J7RW4Ob0431eQuSF/Mm7h1WeSr+LC8SkPAn3fc9htFW7k5sIq2xLRKVgxAosb8vo08FfRpiq2p9BTdiUGkttbMXWukLRUMMfj63eq+orwYSOetkJGUW8dzClTttC3+mOB06iZqKPelFOnt+lNKlw9CeIuLBDsmOkne7I08yE5vVcTXzMdizkoLnITnNGz/EVK7SUV4V+gABQMFsablBORb9MvYXZ1Gef6W4OfrbLTpZ13Hn1gENzboNy4tevLnjSbingZnGn7WrIBYIjmRlp2XaWWa3Tvw1thA8ItFzd3BKg5DMeiTCA1McqaFE3YFRtaMMOlyNx11vf7X8m9uHzlzaIeWWdtBP/UoVtChtIxcM6hD3cB/fiEqBFt1lB8R+dhAMKtGJWbEeBpwz9wfoNDALIKXFmRzISMc3Xr0T3iTKdzWc1hYU8Ski8Drpl3auAXsfoxL3K7AWKzvG/F/I2g6qRvs7WfXFFEDkeX3qOLVsXCNK4Wq7g46SoK4Fr+4ep5Ti6yZP4VF400d+x9W8+BI5lSUilgemIPROcEPYwqYFE7V9LC/GVsryS7aCv+lcNaf73zVO9HTNxHJuyk1NZEodXZruevnftZwrhPw4ZcV+9ihmSjd/1D4/Q5FYAfFlZPnvAr/+gEQYy9lavBAFw/2H/OEDhohdN1VarSCAuGYzldi0qqBS1vC6NCfVFP5LpvqcB1wjdM+qauEubXRnCExAzdwnHLi69kcqAv4ZvoNR87Qm24d/tf188kj46gNAbZyGK9UCWELsiQzfcqhW5TbEAHxSDYm1Wt1SKrOSD7hgKx2XMYiwqVfdMUuCY6b3dw27xdvy6iJcze3hFuH9q5aJQCa5e8p1KNDbpW7bZ29iBA/3RRSx4nA3JvNdJ4XAgYSqWI4FOvCV9jxxz75iCYpGGJmOrWnciSrZuv+xgJLOgLQpqtwD/Cl5Mu8leJzw9Ur/CdAeJ5n0d+1oAIaWozcRS6dguY8NmvAkGIWmlv68FpWbVtNcEr4clG1XXUFnfzoJoC7rdYCeCYKMANxqqSNlen2VSgGMBZUaKtzVnqtgvb2V7bKAqQjG99RmCgv4lOXBHGSQJhx0z9mgLk8HmM+JNxRl0Pk5+XtlnmURXrqHN0qX3JzVJgKqEVMMpxXvvKwLdCQ8r09XmyqhuC5unD/4RqgPCKUWdlY3oqzJ3sXhxQl/c/H7EznfV4MQpmCCv7b9W57RS3sTP//Bf1MlMABtDgr/iVWRZ1rCnJMltZkS8AJbwS3j5MIHx0I/bEkJum3uthz0sbF961K5c48M4c79alJoozLCJVMyXrXqXzzZ4qiCyHrYpvlRY0/fWNmc4HOQrizzeWoBWu/3Z2ATCVwrVqKw6nX+62hO4sLfnNEhFl0kzL6bJvoFr09By6jCS0c972GHEh/9D9NrHqHaUE2u0Bc7bR3YR/zM3wsZGM/QwvzSiYtwt4W9VD19fL5NJnfvn4v++n/4oPVLf9qVSMuKF6EanBGJ3a8rEVR6JdReuf9y9SzfA3S7j4Ex0bZXdDJo4LbWCZw5zEz5/B1fBJUgu6g75c33nnhZ2TB07g4M5u2Lx0hug/eeO3wxwoieTjVIxQyz5msEqJKyfnO2yLSSSHq2YfEl5Fwelz9PNWWw/mFxmthiumxi2RCzWam9VLRGlzQ5h/1Rtypu1sqe9UHnoCDXrwOT1sp4/OV7PoBRkSGZFzNYe9TAJ46Xhyv2xMlronTPL2JO8RnHfP06+jnunV458hDsD7hlhLcpJzC9WDWyLM88DTP99xhFxvmzZ4Czih72Dq7kz6mSBbN0C9xpnaSDLsKBPp0fv/oKFK/LPO+0tq5P1qWwbPUw7R+VNKN39Tj66jNiGjYbkBHfWacTkjD65Khm1/Yx1pgw2rM1K+FkS0tADrWRAqD3XOaakA1Kx0tcFsBxUF6r1t+pbPuykgvkF+nysIaOmYRM/P/aCDMITNDr2lDa8uiNxp9jxL/5TVErWi1qdgBjrFEhQjS7D113Ml8PwWwvTGfMSFGzU6yngFmgqLHjiv+qX1eSkxnqw5u8vcfT+n9lnJo0gD1lfe3lhvcKFvqFG9NTyCwcU1sSEer36R/NGNFqRTY8jhxeemgox9syWclvKU30cgPybhoJkvxsFTdznFoaivMGj2kNjXR1xGOTM/f1dnU4Tm7glitGFNfZHArrxiJ/LwzbA+75/tUXjBGsLuCXZ+62JxvQM1qO676B7f8FrsBAbpAVE3Z0NSo8QEN87mH91rsUGWGKVNIvsFoiKWiVNeiS1vttOYVJ06Zl6LMxiu65hxeZQmGnzCLEUbGKnQE7Q5sm1VeCad10ZHQs94nrFBTrbGEkZ9dilXmDxyH6GtI3WgdexQJDqJ43if7dS2w079wKcXD6JosnrCKqGcymn6eYsTANluDgsufQ1bupm9GIpFMzOO/7qcfGoXPfwa9fipKtbbSHnmP50rZq2uQmZup07xCn8uk1NKuFD6T2IGo936BD44LWT6omAaou3c1GQpOVBySpCsOSjqjpj1N8hCbeWCR1JPzTWh069zQA5Vhz9JnNnuF2f2KqmyTKootSeD7PeBSkUfzVcv/Yhdb962ZSeRjB2DQrM25MhqSWccw/et2RhcQ/2zTLUk+T3hhCGxV69pi0lg6Iq6UdaE+TPGrXbqM29THNuGohU/2w8GMJ0eRVHYTDox6lFjoItpeIJdd3olLJd86VvW5XCtLLngI+e+nqqPoS4wjO/vCbEpol0ho2rH9CR1lXnpvIebP0Z8DKnK/eri7UOWi8yzOIYJ4SOOq2PRvEGWFtNPgwrsk6A8ymolijuE1cs/XSPnt9mz/yGXxJeWGTmC2eclXARlJfu10O8qDdOJnFcDEKzm6p6RK96rgmSrd6oj8Yv4AE21wx6vOwUn1NS3QvKQXT5nKPBoKkPGyMR02mP86EuIOt/SHqvN/qc8T6eT1rQmhMILQ44fgRA5oOrKs5PUv1v04djVPx5adUXorBXg4mJ379kH2h0KPHG82oTnqgqW7PV1vohpgk6jKmK+nZAuY7Ee3rcpo52Onge+0lS4bViIp3gTkiO6emgOss/XR+/Xmmzv5H5n1lwaMUL+JZyRRJmDwKThhi8pcfYM5zzF1MQqSRlukLZgVvMH5pqjZ3tFGvw9LI/I5jxVptgnO10UlhQ0htk8NZYihDAL1B6ZAzvzdPpylE0myU4SZqRdWELxMFmdsqapqCFh4yDeUb1BTliOTi9nyRqwf6Oe4zRzWI/KQECjbwFAGwOtENc39oF80h3kqJTQVpFD6nK+2Kc4J+zfRkS7C1UDr5SNqUzlUvd1B70oLKO62V/2Z9uWLGaQkLWB8yaHLCZ+VHRMFoqH47KPMWXOBX8mSMYDfQFunp30FpFHvs1ErvMCCmkcHp/qMyBViXsYKrlMlrXoxZi3G5FtIW5P0JDs1a+w+Jn/gLHgmSxIjtM9nWpQHMtFpgkQ3p9TbUiufmNd2IvwK8mmKNkkoPRzJ4a2GwNdNVDjOhH6ePLUNH+jd/uKbwgRQIEL19JaUOhXPZdzm9B91HORG21G8Ht//m7Qnfpk0NcNaRkGstmsCZyg1RXE2czMACFpjTT0BYfvmHq7jsZI+Q45lffw2Q8qUnzutT/MLSgpiorxPOawBXAn1QYWKJwjl05So29KuT+rWRa81bBzex9sytMYLAuHwsekyHOyoyh6PuhvxKWfWXQXgbUZu0bHvV5qNl09DM42EEOG7F8siMnSiHntEG+E+CFORZa7wfLlD+THPE61pHpS3CPXqN/ocsmsbYqdFIyc6p6Wer2FRyY0KmNdyEnjt4s2vu9IodkLBMgRkly+6m+93f/FRDmZmEkWqpcbR+mqTqUDt4RPFnTf8IgL1PiPPicon0qL44+Cvu/s0eq5asj18iOoGObJnOLAsb0GNIptUvCzGfFHbO/4OQgx5hBFp+2teQB9mYisLeBZ0hu8zrVNk/gvIT+NrCxDjMx14JBagy/Q2E1dwIPHT+22I7tjZSgX4d5cN51GDBsk8gGb1y4zeb/h+/3DjfL4D1rdWXo72rJuCbEtldF4PqQsh4b2ay6yClEdyF+qg4hT0UOuhtfPPA0ZI4j0yje2WccT0kTTtUfvZc0e4ssDdrbzKOSPlpj6ysPVvOt+aDzmzEzEXuDp1vlSMOnfbgoX8GtM48hdwSFc+vEsbKPJjTC8g5HV+U/9EU+YwbZri4iWrkAZ7pwqTK62DqSnlYGN/IDlznspUwVsJKMwusG06qF9E2Zj2yl0xawwhz6NDpe8exfhiYLyaBF7tfmNZJyMhRbZpbPz0zEt/piqws3I+Pey4EeaJ5os+kynXT46fuJg1WSYpJ+gY74L+Mv+2UftgiUskEx6uSv/wFqn07M+/ikfHsyfF5ixdzrp5fVC9nJWN+ur6grNe1dNA+jRcd4cuqNW+TZ/5N7bh5N3KOPfNjjzIsfFwOiCaqB2n6uOmHm1qOhx7VMikbO9RWL6y+eF5KJvB2XfJ524qKLa9VLYKySvHvGiEHvCOgWB34L/V5dlDXTrUmNfvlzzQTUq8VGtvmIiKjgiFIFiQn9BvEun0/kkOeB/aXuFPWX+SFRsTqlxdL7Vk36hWm80pwU+frmsN1v79Hf7ZjPwsHSz1DeszGEHh68qc3c7aAXP2U6/nv6inMP3dTBFpl2P9jjAHwbTxyw5otSKB2I6q9E1LziJYmJ9ZuV/JcSd7Cwl9L+zRn3AHfpNPgO6cmYr3vfeS29wXAitDCffmr41KDCGoXvg/3U/a2lSWGZa21wluDif95oQJRb3iiO/sWEv4/oyBOk/HyNKTA/3mdWxZ7BEYqhZEe+OJd14RhILXPke8lPmkd3VBd5VXmHjrUOE4Lqb7KlsM8GXvzi6jOfGtmxQju3Pz/SgM87xqAwHsuykJS0e/wbTxyxS4i/LhQuXH6UP+x9RE3fh7WBNsVajIsR09fgrXYcx98hefPSw7lfv8C51vckSq9MHx+w5j8CN5oc0vvUXuanEu5TIqHZC9a+n2yLQ6SENF7jdIdvyWJdqQLyq0S809BZrNB9gtw+Ayum8mpvCKu+RBO3JOu6vPqEXS2s4CFyEkDP803nNW5bP2Kt83Oe4kLl+v7ZZCl2YS1UCIjtgOjkhDYovZId5nk2CcUbOoWGjC0ejx7fNuX69Iq35wUkI/1Hs3GXaM7DUuc7K73FIZKNkQW5aXPOLdAlG0+Fh7aLbeYfWEmBryaxhvePQzhmRbjSoHqkHEmgW8P2P1G4wJn9dIS6z7ybgV2HCqXsNUQQi9yDoU16wrR4xeQf19JdrekkwKFe5HuHGt0jaJH/l0QEuO29gBU0iReQZChFxMGWoWzK3XCbJG8jmYiI64hTmpx8pdQsEPaJyCwXuLV1q++ZbVOoT1Hed3PO65mAcdHUkMEZKEcoLoJkRqEdrUQXWSJCt0+9dh2vjU1VtjSIRu9K4kLxzo8V6zWEf1p4dNw9umLM8PI/aaNJCn1k6SyPelsLofT1zz5n0URIcFbrw66+eJpcrG5drdqX2F5YhKYvDQkohuw69tN2vTF3JqLjQkC1Ngtk2f5P7xRwk0gV06ybG175ytT41rLmME05snDne/zZVwShFalFq/r3XzeQS78kgzl3KxAZ+LUbv4wet91pxx+2vDAGVoVTnSHj9FMdc+CYvd6HPCrV7MyI31jaIHaCngUOQnKHGRKsDFm89BZID8aooem2xFks/yq7g28eot1YB0DrpflJXy/yXYY4Gn8ytCkcq5XgOQYSCEncPFS/+6Jt5ueq9AVIjDrsL/L2eTV4QKrs+NHbQlGmdVd8cCekZE9J6T4idO8mDl/C7JQNAJPj4SXlHoFtzRijhVVLJ7V0f40Q7cIifiyvBRRsGUomF076we8IlQmB8tN+K1+29n/ANmg69kYVx1MJoAKFutpO7y4TQBCAzHZgC8s/9KiZnJgSMO/2Z7nxt52xz+UTIYHNlYChWsa9sjRuoOzXh/gn91AAAAhEaARpkgJv8hYjk5sVSzcwivcYXXbYv/SApx9YyOqerQCutnnJ5rq3KwVNub4RyG5zXscyTs36ZTOEHg2QwJvRLK6kiaSZLCTO2zwbhgADN5Hxf+c9OhMO3EbguE+WMvDx4JD3+IMb9AubW8wNR1l4yc8Gty6BrUbsXuNfvEPKmp2ov1pnuFkCEdNnFm3wRrIC/Gf4wsH1WEGXEgKp4mcko029n8+ZVxb8YFwM2HouwmR9rjeFBfwG1d4RAuIOmY6XCYJOUx0GruSmw2NTRqqhqBf49XnsIrE9+nIOjTFWbOlQSn4wxwqi1evjH1UoQDB1DZUovHlF+xeGiN7GaoxA49aXbYjUtuHVKFpyFXzLsYRaXSSRO4KonmHECOjuNrcDeY21MiscEGuO+fdf1zfdOu0KOm/4YBVGgoiTjqICBZsxzZiR7xAAAAAA=';
const logoImg=(w,c)=>'<img class="logo-img'+(c?' '+c:'')+'" src="'+LOGO+'" width="'+w+'" height="'+w+'" alt="bawain_pls">';
const bow=w=>'<svg class="bow" width="'+w+'" height="'+Math.round(w*0.625)+'" viewBox="0 0 40 25" aria-hidden="true"><path d="M20 12.5C14 3 3 1.5 3 8.5c0 7.5 11 8.5 17 4z" fill="#EBC8CF" stroke="#B99582" stroke-width="1.2" stroke-linejoin="round"/><path d="M20 12.5C26 3 37 1.5 37 8.5c0 7.5-11 8.5-17 4z" fill="#EBC8CF" stroke="#B99582" stroke-width="1.2" stroke-linejoin="round"/><path d="M18 14 14 23M22 14l4 9" stroke="#B99582" stroke-width="1.2" stroke-linecap="round" fill="none"/><circle cx="20" cy="12" r="3" fill="#F7E5E8" stroke="#B99582" stroke-width="1.2"/></svg>';

/* ---------- constants ---------- */
const ST={pending:['Menunggu dibeli','warn'],purchased:['Sudah dibeli','rose'],processing:['Diproses seller','sand'],shipped:['Dikirim seller','sand'],partial:['Diterima sebagian','sand'],received:['Diterima di China','ok'],cancelled:['Dibatalkan','mute']};
const PAYST={unpaid:['Belum bayar','bad'],partial:['Sebagian','warn'],paid:['Lunas','ok'],over:['Lebih bayar','sand'],cancelled:['Dibatalkan','mute']};
const METHODS=['Transfer BCA','Transfer BRI','Transfer Mandiri','QRIS','E-wallet','Tunai'];
const PLATFORMS=['Taobao','1688','Xianyu','Pinduoduo','Weidian','JD.com','Lainnya'];
const PTYPES=['DP','Cicilan','Pelunasan','Refund'];
const PAGES={catalog:1,dashboard:1,customers:1,orders:1,'new-order':1,payments:1,purchasing:1,receiving:1,packing:1,shipping:1,finance:1,users:1,reviews:1};
const pill=(t,tone)=>'<span class="pill '+tone+'">'+esc(t)+'</span>';
const payPill=st=>st==='hidden'?'':pill(PAYST[st][0],PAYST[st][1]);
function HPAY(){return !PUB&&!can('payments',1);}
const STT={pending:['Menunggu tiba','warn'],partial:['Diterima sebagian','sand'],received:['Diterima di China','ok'],cancelled:['Dibatalkan','mute']};
const stOf=(o,s)=>(o&&o.type==='titip'?STT:ST)[s]||ST[s];
const itemPill=(st,o)=>{const x=stOf(o,st);return pill(x[0],x[1]);};
function grp(o,i){const s=i.status;if(s==='cancelled')return 'cancelled';if(s==='received')return 'received';if(s==='pending')return o.type==='titip'?'inprogress':'pending';return 'inprogress';}

/* ---------- data ---------- */
let db=null;
function loadDB(){return null;}
function saveDB(){try{if(db&&!PUB)localStorage.setItem('bp-seen',db.seen||'');}catch(e){}SYNC.mark();return true;}
function emptyDB(keep){return{settings:keep||{rate:2300,feePct:10,rateKg:90000,rate100:10000,volDiv:6000,volRateKg:90000,volRate100:10000,volRateL:6000,packOpts:defPack(),pay:'Transfer BCA 000 000 0000 a.n. (isi rekening Anda di Pengaturan)'},customers:[],orders:[],payments:[],log:[],seq:{c:0,o:0,p:0,k:0,l:0},packages:[],ledger:[],seen:new Date().toISOString(),demo:false};}
const isTitip=o=>o.type==='titip';
function weightFee(g,rk,r100,cap){let kg=Math.floor(g/1000),rem=g-kg*1000,up=false;if(rem>700&&rk>0){kg+=1;rem=0;up=true;}const blocks=Math.ceil(rem/100);let rf=blocks*r100,capped=false;if(cap&&rk>0&&rf>rk){rf=rk;capped=true;}return{kg,blocks,rem,rfee:Math.round(rf),capped,up,fee:Math.round(kg*rk+rf)};}
const isIdr=i=>!!i&&i.cur==='IDR';
const unitRp=(i,rate)=>isIdr(i)?(+i.rmb||0):(+i.rmb||0)*(+rate||0);
const priceTxt=i=>isIdr(i)?fmtRp(i.rmb):fmtY(i.rmb);
const lineTxt=(i,rate)=>{const q=num(i.qty),p=num(i.rmb);return isIdr(i)?fmtRp(q*p):fmtY(q*p)+' · '+fmtRp(q*p*num(rate));};
const fmtL=x=>(Math.round((+x||0)*1000)/1000).toLocaleString('id-ID',{maximumFractionDigits:3});
const volTxt=it=>{const cm=num(it.qty)*num(it.dl)*num(it.dw)*num(it.dh);return (draft.wmode==='order'&&num(draft.volRateL)>0)?fmtL(cm/1000)+' liter · '+fmtRp(Math.round(cm/1000*num(draft.volRateL))):fmtW(cm/(num(draft.volDiv)||6000)*1000);};
function volOf(o){let g=0;for(const i of o.items){if(i.status==='cancelled'||!i.vol)continue;g+=i.qty*(i.dl||0)*(i.dw||0)*(i.dh||0);}return g/(o.volDiv||6000)*1000;}
function packOf(oid){let s=0;((db&&db.packages)||[]).forEach(k=>(k.fees||[]).forEach(f=>{if(f.orderId===oid)s+=f.amount;}));return s;}
function fmtW(g){g=Math.round(g);return g>=1000?(g/1000).toLocaleString('id-ID',{maximumFractionDigits:3})+' kg':g+' gr';}
function batchInfo(o){
  const act=o.items.filter(i=>i.status!=='cancelled'),L=[];let pend=0;
  db.packages.forEach(k=>{
    const lines=k.items.filter(x=>x.orderId===o.id);if(!lines.length)return;
    let g=0,vcm=0,q=0;
    lines.forEach(x=>{g+=+x.g||0;q+=x.qty;const it=o.items.find(z=>z.id===x.itemId);if(it&&it.vol)vcm+=x.qty*(+it.dl||0)*(+it.dw||0)*(+it.dh||0);});
    if(g>0)L.push({pid:k.id,g,vcm,q});else pend++;
  });
  const all=act.length>0&&act.every(i=>packedQty(o.id,i.id)>=i.qty);
  return{list:L,pend,all};
}
const isBatchOrd=o=>!!o&&o.wmode==='order'&&o.wbatch===true&&!o.noWeight;
function calcT(c,items,extra,pack,bg){
  const tt=c.type==='titip',bill=!tt||c.billGoods===true,cap=c.cap!==false,nw=c.noWeight===true&&!tt,wo=c.wmode==='order'&&!nw,bm=wo&&c.wbatch===true&&!!bg,done=bm?(bg.all&&bg.pend===0&&bg.list.length>0):(wo&&(+c.weighG||0)>0),lit=wo&&(+c.volRateL||0)>0;
  let qty=0,rmb=0,idr=0,grams=0,vcm=0;
  for(const i of items){if(i.status==='cancelled')continue;const q=+i.qty||0;qty+=q;if(i.cur==='IDR')idr+=q*(+i.rmb||0);else rmb+=q*(+i.rmb||0);if(!wo)grams+=q*(+i.grams||0);if(i.vol)vcm+=q*(+i.dl||0)*(+i.dw||0)*(+i.dh||0);}
  if(nw)vcm=0;
  const rate=+c.rate||0,val=Math.round(rmb*rate+idr),sub=bill?val:0,gfee=bill?Math.round(sub*(+c.feePct||0)/100):0,Z={kg:0,blocks:0,rem:0,rfee:0,capped:false,up:false,fee:0};
  let w=Z;const brows=[];
  if(bm){
    grams=0;
    bg.list.forEach(b=>{const bw=weightFee(b.g,+c.rateKg||0,+c.rate100||0,cap);let bvl=0,bvg=0,bv=Z,bvf=0;
      if(lit){bvl=b.vcm/1000;bvf=Math.round(b.vcm/1000*(+c.volRateL));}
      else if(b.vcm>0){bvg=Math.round(b.vcm/(+c.volDiv||6000)*1000);bv=bvg>0?weightFee(bvg,+c.volRateKg||0,+c.volRate100||0,cap):Z;bvf=bv.fee;}
      brows.push({pid:b.pid,q:b.q,g:b.g,w:bw,vl:bvl,vg:bvg,v:bv,vfee:bvf});grams+=b.g;});
  }
  else if(wo){if(done){grams=Math.round(+c.weighG);w=weightFee(grams,+c.rateKg||0,+c.rate100||0,cap);}else grams=0;}
  else if(tt){grams=Math.round(grams);w=weightFee(grams,+c.rateKg||0,+c.rate100||0,cap);}else grams=0;
  const show=bm?false:(!wo||done),vgEst=lit?0:Math.round(vcm/(+c.volDiv||6000)*1000),vlEst=lit?vcm/1000:0;
  let v=Z,vg=0,vl=0,vfee=0;
  if(bm){brows.forEach(b=>{vl+=b.vl;vg+=b.vg;vfee+=b.vfee;});}
  else if(lit){vl=show?vlEst:0;vfee=show?Math.round(vcm/1000*(+c.volRateL)):0;}
  else{vg=show?vgEst:0;v=vg>0?weightFee(vg,+c.volRateKg||0,+c.volRate100||0,cap):Z;vfee=v.fee;}
  const wfee=bm?brows.reduce((a,b)=>a+b.w.fee,0):w.fee,fee=gfee+wfee+vfee;
  return{qty,rmb,idr,val,sub,gfee,bill,wo,bm,brows,nw,done,wpend:wo&&!done,vgEst,vlEst,wfee,rfee:w.rfee,capped:w.capped,wup:w.up,kg:w.kg,blocks:w.blocks,rem:w.rem,vg,vl,vkg:v.kg,vblocks:v.blocks,vrfee:v.rfee,vcapped:v.capped,vup:v.up,vfee,fee,extra,pack,total:sub+fee+extra+pack,grams};
}
function totals(o){return calcT(o,o.items,o.extra||0,packOf(o.id),isBatchOrd(o)?batchInfo(o):null);}
function seed(){
  const now=new Date(),d=emptyDB();d.demo=true;
  const C=[['Ayu Lestari','0812-1111-0001','Palembang','Jl. Contoh No. 12, Ilir Barat I'],['Nadia Putri','0812-1111-0002','Jakarta Selatan','Jl. Contoh Raya No. 8, Kebayoran'],['Salsabila Rahma','0812-1111-0003','Bandung','Jl. Contoh No. 5, Coblong'],['Citra Maharani','0812-1111-0004','Palembang','Jl. Contoh No. 21, Kemuning'],['Dewi Anggraini','0812-1111-0005','Medan','Jl. Contoh No. 3, Medan Baru'],['Rizka Amalia','0812-1111-0006','Surabaya','Jl. Contoh No. 17, Gubeng']];
  C.forEach((c,i)=>d.customers.push({id:'C-'+pad(i+1,3),name:c[0],wa:c[1],city:c[2],address:c[3],note:'',created:iso(addDays(now,-150+i*20)),archived:false}));
  d.seq.c=C.length;
  const O=[
    [0,150,'Taobao',[['Tas bahu kulit mini','Krem, ukuran S',1,168,'received'],['Scrunchie satin set 5','Pastel mix',2,22,'received']],'full'],
    [1,118,'1688',[['Cardigan rajut oversize','Mocha, free size',1,89,'received']],'full'],
    [2,86,'Xianyu',[['Jepit rambut pita','Putih',3,12,'received'],['Kaos kaki renda','Pink',4,9,'received']],'full'],
    [3,60,'Taobao',[['Blouse ruffle','Ivory, M',1,115,'received'],['Rok lipit mini','Cokelat, M',1,98,'received']],'full'],
    [0,34,'Taobao',[['Blouse ruffle','Ivory, M',1,115,'shipped'],['Rok lipit mini','Cokelat, M',1,98,'received']],'dp'],
    [4,16,'Pinduoduo',[['Tumbler keramik','Blush',2,45,'processing']],'dp'],
    [5,9,'Taobao',[['Dress satin slip','Champagne, S',1,189,'purchased'],['Cardigan pendek','Pink, free size',1,76,'pending']],'none'],
    [1,4,'Weidian',[['Kalung mutiara mini','Silver',2,35,'pending'],['Anting pita','Pink',3,18,'pending']],'dp'],
    [2,2,'Taobao',[['Sepatu flat bow','Nude, 37',1,138,'pending']],'none'],
    [3,1,'1688',[['Cermin lipat saku','Pink',3,14,'pending']],'none']
  ];
  const pay=(o,amt,type,date,method)=>{d.seq.p++;d.payments.push({id:'PAY-'+pad(d.seq.p,4),orderId:o.id,customerId:o.customerId,date,amount:amt,type,method,note:'',created:date+'T14:00:00'});};
  O.forEach((r,i)=>{
    const date=iso(addDays(now,-r[1]));
    const o={id:'ORD-'+pad(i+1,4),customerId:d.customers[r[0]].id,date,platform:r[2],rate:2300,feePct:10,extra:i%3===0?15000:0,note:'',cancelled:false,
      items:r[3].map((it,k)=>({id:'i'+(i+1)+'_'+k,name:it[0],variant:it[1],link:'',qty:it[2],rmb:it[3],actual:null,boughtOn:it[4]==='pending'?null:date,status:it[4]})),
      history:[{t:date+'T09:00:00',text:'Order dibuat'}]};
    d.orders.push(o);d.seq.o++;
    const t=totals(o).total;
    if(r[4]==='full'){const a=Math.round(t/2/1000)*1000;pay(o,a,'DP',date,'Transfer BCA');pay(o,t-a,'Pelunasan',iso(addDays(now,-r[1]+6)),'QRIS');}
    else if(r[4]==='dp'){pay(o,Math.round(t/2/1000)*1000,'DP',date,'Transfer BCA');}
  });
  const TT=[[2,40,'Titip paket',[['Pakaian set (beli sendiri)','Campur',3,300,'received',85],['Sepatu sneakers','Putih 38',1,750,'received',210]],'full'],[5,5,'Titip paket',[['Skincare set','Beli di toko online',2,425,'pending',120]],'dp']];
  TT.forEach(r=>{
    const date=iso(addDays(now,-r[1])),n=d.orders.length+1;
    const o={id:'ORD-'+pad(n,4),type:'titip',customerId:d.customers[r[0]].id,date,platform:r[2],rate:2300,feePct:0,rateKg:90000,rate100:10000,extra:0,note:'',cancelled:false,items:r[3].map((it,k)=>({id:'t'+n+'_'+k,name:it[0],variant:it[1],ref:'',link:'',qty:it[2],rmb:it[5]||0,grams:it[3],actual:null,boughtOn:null,status:it[4]})),history:[{t:date+'T09:00:00',text:'Order titip paket dibuat'}]};
    d.orders.push(o);d.seq.o++;
    const t=totals(o).total;
    if(r[4]==='full')pay(o,t,'Pelunasan',iso(addDays(now,-r[1]+3)),'QRIS');else pay(o,Math.round(t/2/1000)*1000,'DP',date,'Transfer BCA');
  });
  d.orders.forEach(o=>d.log.push({t:o.date+'T09:00:00',text:'Order baru '+o.id+' dari '+d.customers.find(c=>c.id===o.customerId).name,orderId:o.id}));
  d.payments.forEach(p=>d.log.push({t:p.date+'T14:00:00',text:'Pembayaran '+p.type+' '+fmtRp(p.amount)+' · '+p.orderId,orderId:p.orderId}));
  norm(d);
  [[-150,'Modal masuk',3000000,'Modal awal usaha'],[-70,'Biaya operasional',45000,'Lakban dan kardus'],[-40,'Iklan dan promosi',100000,'Promosi Instagram'],[-20,'Bahan packing',30000,'Bubble wrap'],[-10,'Pemasukan lain',50000,'Komisi referral']].forEach(r=>{d.seq.l++;d.ledger.push({id:'LED-'+pad(d.seq.l,4),date:iso(addDays(now,r[0])),kind:isInCat(r[1])?'in':'out',cat:r[1],amount:r[2],note:r[3],created:iso(addDays(now,r[0]))+'T10:00:00'});});
  const mkPkg=(oid,ids,g,cost,steps,arr,cr2)=>{
    const o=d.orders.find(x=>x.id===oid);d.seq.k++;
    const first=steps[0][0],cr=iso(addDays(now,-first-2))+'T10:00:00',last=steps[steps.length-1][1];
    d.packages.push({id:'PKG-'+pad(d.seq.k,4),customerId:o.customerId,items:ids.map(id=>({orderId:oid,itemId:id,qty:o.items.find(i=>i.id===id).qty})),grams:g,note:'',status:'ready',created:cr,
      history:[{t:cr,text:'Paket dibuat'},{t:iso(addDays(now,-first-1))+'T10:00:00',text:'Berat paket '+fmtW(g)},{t:iso(addDays(now,-first-1))+'T11:00:00',text:'Status packing: Siap kirim'}],
      fees:[],ship:{status:last,method:'Handcarry',courier:cr2,checkoutUrl:cr2?'https://contoh.example/checkout/'+d.seq.k:'',tracking:'CONTOH-00'+d.seq.k,cost,shipDate:(()=>{const cs=steps.find(z=>z[1]==='carried');return cs?iso(addDays(now,-cs[0])):'';})(),arriveDate:arr?iso(addDays(now,-arr)):'',notes:'',history:steps.map(s=>({t:iso(addDays(now,-s[0]))+'T10:00:00',status:s[1],text:SHST[s[1]][0]}))}});
  };
  mkPkg('ORD-0001',['i1_0','i1_1'],650,65000,[[140,'recv_cn'],[138,'carried'],[135,'arrived_id'],[133,'packed_id'],[130,'to_customer'],[129,'delivered'],[128,'done']],128,'GoSend');
  mkPkg('ORD-0004',['i4_0','i4_1'],820,82000,[[6,'recv_cn'],[4,'carried'],[2,'arrived_id']],0,'');
  d.seq.v=1;d.reviews.push({id:'RV-0001',orderId:'ORD-0001',customerId:d.orders[0].customerId,rating:5,text:'Barangnya rapi, packingnya aman, dan sesuai foto. Terima kasih kak!',photos:[],date:iso(addDays(now,-126)),status:'shown',created:iso(addDays(now,-126))+'T12:00:00'});
  d.seen=new Date().toISOString();
  return d;
}
const orderById=id=>db.orders.find(o=>o.id===id);
const custById=id=>db.customers.find(c=>c.id===id);
const custName=id=>{const c=custById(id);return c?c.name:'—';};
const custLabel=c=>c.name+' · '+c.wa;
const invNo=o=>'INV-'+o.id.slice(4);
function paidOf(id){let s=0;for(const p of db.payments){if(p.orderId===id)s+=p.type==='Refund'?-p.amount:p.amount;}return s;}
function info(o){
  const t=totals(o),paid=paidOf(o.id),due=t.total-paid;let st;
  if(o.cancelled)st='cancelled';else if(paid<=0)st='unpaid';else if(due===0)st='paid';else if(due<0)st='over';else st='partial';
  if(HPAY())return Object.assign({},t,{paid:0,due:0,st:'hidden',hide:true});
  return Object.assign({},t,{paid,due,st});
}
function progress(o){
  const its=o.items.filter(i=>i.status!=='cancelled');
  if(o.cancelled||!its.length)return{label:'Dibatalkan',tone:'mute'};
  const n=its.length,c=s=>its.filter(i=>i.status===s).length,rec=c('received'),pen=c('pending'),part=c('partial');
  if(rec===n)return{label:'Lengkap di China',tone:'ok'};
  if(rec>0||part>0)return{label:'Diterima '+rec+'/'+n+(part?' (+sebagian)':''),tone:'sand'};
  if(pen===n)return isTitip(o)?{label:'Menunggu barang tiba',tone:'warn'}:{label:'Belum dibeli',tone:'warn'};
  if(pen>0)return{label:'Dibeli '+(n-pen)+'/'+n,tone:'rose'};
  return{label:'Sudah dibeli',tone:'rose'};
}
const newCustId=()=>{db.seq.c++;return 'C-'+pad(db.seq.c,3);};
const newOrdId=()=>{db.seq.o++;return 'ORD-'+pad(db.seq.o,4);};
const newPayId=()=>{db.seq.p++;return 'PAY-'+pad(db.seq.p,4);};
function logEvt(text,orderId){const cu=curUser();db.log.push({t:new Date().toISOString(),text,orderId:orderId||null,by:cu?cu.name:''});if(db.log.length>300)db.log.shift();}
function hist(o,text){o.history.push({t:new Date().toISOString(),text});}
function addPayment(o,amount,type,date,method,note){
  db.payments.push({id:newPayId(),orderId:o.id,customerId:o.customerId,date,amount,type,method,note:note||'',created:new Date().toISOString()});
  hist(o,(type==='Refund'?'Refund ':'Pembayaran '+type+' ')+fmtRp(amount)+' ('+method+')');
  logEvt((type==='Refund'?'Refund ':'Pembayaran '+type+' ')+fmtRp(amount)+' · '+o.id,o.id);
}

/* ---------- ui state ---------- */
const ui={pkQ:'',pkCust:'',pkW:{},tQ:'',tF:'all',tSort:'grp',pubErr:false,tFlag:'',pdv:'',flagSel:'',tPage:1,catSel:{},catForm:{photo:null},cart:{},page:'dashboard',period:'month',from:'',to:'',oQ:'',oPay:'all',oType:'all',oSort:'new',oFrom:'',oTo:'',oPage:1,cQ:'',cArch:false,cPage:1,pQ:'',pMethod:'all',pPage:1,uF:'all',uQ:'',uPage:1,rv:{rating:0,text:'',photos:[]},vF:'all',vR:'all',vPage:1,invView:'card',busy:false,token:'',fromAdmin:false,aTab:'users',aPage:1,fTab:'pl',fG:'month',fPage:1,rF:'all',rQ:'',rPage:1,kPage:1,sF:'all',sQ:'',sPage:1,modal:null,bell:false};
let draft=null,confirmFn=null,lastFocus=null,lastKey='',dupKey='',toastT=null;

function range(){
  const now=new Date(),t=todayISO();
  switch(ui.period){
    case 'today':return[t,t];
    case 'week':{const wd=(now.getDay()+6)%7;return[iso(addDays(now,-wd)),t];}
    case 'month':return[iso(new Date(now.getFullYear(),now.getMonth(),1)),t];
    case 'year':return[now.getFullYear()+'-01-01',t];
    case 'custom':return[ui.from||'0000-01-01',ui.to||'9999-12-31'];
    default:return['0000-01-01','9999-12-31'];
  }
}
const PERLABEL={today:'Hari ini',week:'Minggu ini',month:'Bulan ini',year:'Tahun ini',all:'Semua waktu',custom:'Rentang tanggal'};

/* ---------- small ui bits ---------- */
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),2600);}
function empty(title,text,btn,act,extra){return '<div class="empty"><div class="empty-bow">'+bow(44)+'</div><h3>'+title+'</h3><p class="muted">'+text+'</p>'+(btn?'<button class="btn btn-soft" data-act="'+act+'" '+(extra||'')+'>'+btn+'</button>':'')+'</div>';}
function paged(arr,k){const per=20,pages=Math.max(1,Math.ceil(arr.length/per));let p=ui[k+'Page'];if(!(p>=1))p=1;if(p>pages)p=pages;ui[k+'Page']=p;return{rows:arr.slice(0,p*per),page:p,pages,total:arr.length,shown:Math.min(p*per,arr.length)};}
function pager(k,pg){
  const more=pg.page<pg.pages;
  return '<div class="pg pg-more" data-k="'+k+'" data-more="'+(more?1:0)+'"><span class="muted">Menampilkan '+pg.shown+' dari '+pg.total+' data</span>'+(more?'<button class="btn btn-ghost sm" data-act="pg" data-k="'+k+'" data-d="1">Muat lebih banyak</button>':'')+'</div>';
}
let moreT=0;setInterval(()=>{if(document.hidden||ui.modal)return;const el=document.querySelector('.pg-more[data-more="1"]');if(!el)return;const r=el.getBoundingClientRect();if(r.top<window.innerHeight+350&&r.bottom>0&&Date.now()-moreT>350){moreT=Date.now();ui[el.dataset.k+'Page']=(ui[el.dataset.k+'Page']||1)+1;refreshList();}},250);
function showErr(list,sel){
  const el=$(sel||'#formErr');if(!el)return;
  el.innerHTML='<strong>Periksa kembali</strong><ul>'+list.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
  el.hidden=false;el.scrollIntoView({block:'nearest',behavior:'smooth'});
}
function copyText(text,okMsg){
  const fb=()=>{ui.modal={type:'copy',text};renderModal();setTimeout(()=>{const t=$('#copybox');if(t){t.focus();t.select();}},40);toast('Salin manual dengan Ctrl/Cmd+C');};
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(()=>toast(okMsg||'Tersalin'),fb);return;}}catch(e){}
  fb();
}

/* ---------- shell ---------- */
const NAV=[['Ringkasan',[['dashboard','Dashboard','home']]],['Customer',[['customers','Customers','users'],['reviews','Review customer','star']]],['Order',[['catalog','Katalog produk','box'],['orders','Semua order','orders'],['new-order','Buat order','plus'],['payments','Pembayaran','card']]],['Pembelian',[['purchasing','Daftar pembelian','cart']]],['Fulfillment',[['receiving','Penerimaan barang','check'],['packing','Packing','box'],['shipping','Pengiriman','truck']]],['Keuangan',[['finance','Laporan keuangan','chart']]],['Pengaturan',[['users','User dan akses','user']]]];
const SOON=[];
function buildShell(){
  let h='<div class="brand"><span class="brand-mark">'+logoImg(40)+'</span><div class="brand-text"><div class="brand-name">bawain_pls</div><small>Jastip manager</small></div><button class="icon-btn collapse-btn" data-act="collapse" aria-label="Ciutkan sidebar" title="Ciutkan sidebar">'+ic('panel')+'</button></div><nav class="nav" aria-label="Menu">';
  NAV.forEach(g=>{const its=g[1].filter(i=>!PAGEMOD[i[0]]||can(PAGEMOD[i[0]],i[0]==='new-order'?2:1));if(!its.length)return;h+='<div class="nav-group"><div class="nav-title">'+g[0]+'</div>'+its.map(i=>'<a href="#'+i[0]+'" data-act="nav" data-page="'+i[0]+'" title="'+i[1]+'">'+ic(i[2])+'<span class="lbl">'+i[1]+'</span></a>').join('')+'</div>';});
  h+=(SOON.length?'<div class="nav-group"><div class="nav-title">Phase berikutnya</div>':'')+SOON.map(i=>'<div class="soon" title="Belum dibangun di prototipe ini">'+ic('lock')+'<span class="lbl">'+i[0]+'</span></div>').join('')+(SOON.length?'</div>':'')+'</nav><div class="side-foot"><span class="cdot"></span><span id="cloudState" data-s="sync">Memuat...</span></div>';
  $('#side').innerHTML=h;
  $('#menuBtn').innerHTML=ic('menu',22);$('#gsIc').innerHTML=ic('search',18);
  $('#ctaOrder').innerHTML=ic('plus',18)+'<span class="cta-l">Order baru</span>';
  const av=$('.avatar');if(av){const cu=curUser();if(cu&&cu.photo&&/^data:image\//.test(cu.photo))av.innerHTML='<img src="'+cu.photo+'" alt="">';else av.textContent=userInit(cu&&cu.name);av.title=cu?cu.name+' · '+cu.role:'Profil';}
  renderBell();
}
function renderBell(){
  const unread=db.log.filter(l=>l.t>db.seen).length;
  const items=db.log.slice().sort((a,b)=>a.t<b.t?1:-1).slice(0,12);
  $('#bellRoot').innerHTML='<button class="icon-btn" data-act="bell" aria-label="Notifikasi" aria-expanded="'+ui.bell+'">'+ic('bell',22)+(unread?'<span class="badge">'+(unread>9?'9+':unread)+'</span>':'')+'</button>'+
   (ui.bell?'<div class="drop bell" role="region" aria-label="Aktivitas terbaru"><div class="grp">Aktivitas terbaru</div>'+(items.length?items.map(l=>'<button class="hit" '+(l.orderId?'data-act="open-order" data-id="'+l.orderId+'"':'data-act="noop"')+'><span>'+esc(l.text)+'</span><span class="sub">'+ago(l.t)+'</span></button>').join(''):'<div class="empty" style="padding:20px"><p class="muted">Belum ada aktivitas.</p></div>')+'</div>':'');
}

/* ---------- pages ---------- */
function pageHead(eyebrow,title,right){return '<div class="phead"><div><div class="eyebrow">'+eyebrow+'</div><h1>'+title+'</h1></div><div class="qa">'+(right||'')+'</div></div>';}
function demoBanner(){return db.demo?'<div class="banner"><span>Ini data contoh supaya Anda bisa mencoba. Semua perubahan tersimpan di browser ini.</span><button class="btn btn-ghost sm" data-act="clear-data">Mulai dari kosong</button></div>':'';}

function niceMax(v){if(v<=0)return 1e6;const p=Math.pow(10,Math.floor(Math.log10(v))),m=v/p;return(m<=1?1:m<=2?2:m<=5?5:10)*p;}
function short(v){if(v>=1e6)return(Math.round(v/1e5)/10).toLocaleString('id-ID')+' jt';if(v>=1e3)return Math.round(v/1e3)+' rb';return String(v);}
function salesChart(act){
  const W=560,H=230,L=56,R=12,T=26,B=30,pw=W-L-R,ph=H-T-B,now=new Date(),ms=[];
  for(let k=5;k>=0;k--){const d=new Date(now.getFullYear(),now.getMonth()-k,1);const key=d.getFullYear()+'-'+pad(d.getMonth()+1,2);ms.push({label:d.toLocaleDateString('id-ID',{month:'short'}),v:act.filter(o=>o.date.startsWith(key)).reduce((s,o)=>s+totals(o).total,0)});}
  const max=niceMax(Math.max.apply(null,ms.map(m=>m.v)));
  let g='';[0,max/2,max].forEach(v=>{const y=T+ph-(v/max)*ph;g+='<line class="gl" x1="'+L+'" x2="'+(W-R)+'" y1="'+y+'" y2="'+y+'"/><text class="ax" x="'+(L-8)+'" y="'+(y+4)+'" text-anchor="end">'+short(v)+'</text>';});
  const slot=pw/ms.length,bw=Math.min(44,slot*.5);
  ms.forEach((m,i)=>{const h=(m.v/max)*ph,x=L+slot*i+(slot-bw)/2,y=T+ph-h;
    if(m.v>0)g+='<rect class="'+(i===ms.length-1?'b2':'b1')+'" x="'+x+'" y="'+y+'" width="'+bw+'" height="'+h+'" rx="'+Math.min(6,h/2)+'"/><text class="vl" x="'+(x+bw/2)+'" y="'+(y-6)+'" text-anchor="middle">'+short(m.v)+'</text>';
    g+='<text class="ax" x="'+(L+slot*i+slot/2)+'" y="'+(H-10)+'" text-anchor="middle">'+m.label+'</text>';});
  return '<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Nilai order per bulan, enam bulan terakhir">'+g+'</svg>';
}
function stack(parts){
  const tot=parts.reduce((s,p)=>s+p.n,0);
  if(!tot)return '<p class="muted">Belum ada data.</p>';
  return '<div class="stackbar" role="img" aria-label="Distribusi status">'+parts.filter(p=>p.n).map(p=>'<i style="flex:'+p.n+';background:'+p.c+'" title="'+esc(p.l)+': '+p.n+'"></i>').join('')+'</div><ul class="legend">'+parts.map(p=>'<li><i style="background:'+p.c+'"></i>'+esc(p.l)+'<b>'+p.n+'</b></li>').join('')+'</ul>';
}
function taskPanel(title,count,rows,seeAll){
  return '<section class="card pad"><div class="sec-head"><h2 class="h2">'+title+' <span class="cnt">'+count+'</span></h2>'+(count>rows.length?'<button class="linkbtn" data-act="card" data-k="'+seeAll+'">Lihat semua</button>':'')+'</div>'+(rows.length?rows.join(''):'<p class="muted">Tidak ada yang tertunda.</p>')+'</section>';
}
function pageDashboard(){
  const[a,b]=range(),act=db.orders.filter(o=>!o.cancelled);
  const inO=act.filter(o=>o.date>=a&&o.date<=b);
  const value=inO.reduce((s,o)=>s+totals(o).total,0);
  const recv=db.payments.filter(p=>{const o=orderById(p.orderId);return o&&!o.cancelled&&p.date>=a&&p.date<=b;}).reduce((s,p)=>s+(p.type==='Refund'?-p.amount:p.amount),0);
  const dueOrders=act.filter(o=>info(o).due>0).sort((x,y)=>x.date<y.date?-1:1);
  const outst=dueOrders.reduce((s,o)=>s+info(o).due,0);
  const allItems=[];act.forEach(o=>o.items.forEach(i=>allItems.push({o,i})));
  const q=g=>allItems.filter(x=>grp(x.o,x.i)===g).reduce((s,x)=>s+x.i.qty,0);
  const pend=allItems.filter(x=>grp(x.o,x.i)==='pending'),prog=allItems.filter(x=>grp(x.o,x.i)==='inprogress');
  const per=PERLABEL[ui.period];
  const cards=[
    ['users','Customer aktif',db.customers.filter(c=>!c.archived).length,'customers'],
    ['orders','Order · '+per.toLowerCase(),inO.length,'orders'],
    ['wallet','Nilai order · '+per.toLowerCase(),fmtRp(value),'orders'],
    ['card','Pembayaran masuk · '+per.toLowerCase(),fmtRp(recv),'payments'],
    ['file','Sisa tagihan (semua order)',fmtRp(outst),'due'],
    ['cart','Menunggu dibeli (pcs)',q('pending'),'pending'],
    ['box','Belum diterima di China (pcs)',q('inprogress'),'inprogress'],
    ['check','Diterima di China (pcs)',q('received'),'received']
  ].filter(c=>!(HPAY()&&(c[3]==='payments'||c[3]==='due')));
  const hr=new Date().getHours(),greet=hr<11?'Selamat pagi':hr<15?'Selamat siang':hr<18?'Selamat sore':'Selamat malam';
  const dateLong=new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const pay={unpaid:0,partial:0,paid:0};act.forEach(o=>{const s=info(o).st;if(s==='unpaid')pay.unpaid++;else if(s==='partial')pay.partial++;else if(s!=='hidden')pay.paid++;});
  const ic1=allItems.reduce((m,x)=>{const g=grp(x.o,x.i);m[g]=(m[g]||0)+1;return m;},{});
  const dueRows=dueOrders.slice(0,5).map(o=>'<button class="task" data-act="open-order" data-id="'+o.id+'"><div><div class="t1">'+o.id+' · '+esc(custName(o.customerId))+'</div><div class="sub">Order '+fmtDate(o.date)+'</div></div><span class="amt">'+fmtRp(info(o).due)+'</span></button>');
  const pendRows=pend.slice(0,5).map(x=>'<button class="task" data-act="open-order" data-id="'+x.o.id+'"><div><div class="t1">'+esc(x.i.name)+' × '+x.i.qty+'</div><div class="sub">'+esc(custName(x.o.customerId))+' · '+x.o.id+'</div></div><span class="amt">'+(isIdr(x.i)?fmtRp(x.i.qty*x.i.rmb):fmtY(x.i.qty*x.i.rmb))+'</span></button>');
  const progRows=prog.slice(0,5).map(x=>'<button class="task" data-act="open-order" data-id="'+x.o.id+'"><div><div class="t1">'+esc(x.i.name)+' × '+x.i.qty+'</div><div class="sub">'+esc(custName(x.o.customerId))+' · '+x.o.id+'</div></div>'+itemPill(x.i.status,x.o)+'</button>');
  return demoBanner()+
  '<section class="hero card"><div class="hero-bow">'+bow(120)+'</div><div><div class="eyebrow">@bawain_pls · '+dateLong+'</div><h1>'+greet+', Admin</h1><p class="muted">'+(dueOrders.length||pend.length?dueOrders.length+' tagihan belum lunas dan '+q('pending')+' barang menunggu dibeli.':'Semua pekerjaan sudah terkejar. Tidak ada yang tertunda.')+'</p></div><div class="qa"><button class="btn btn-soft" data-act="add-customer">'+ic('user',16)+' Tambah customer</button><button class="btn btn-soft" data-act="pay">'+ic('card',16)+' Catat pembayaran</button><button class="btn btn-soft" data-act="nav" data-page="purchasing">'+ic('cart',16)+' Update pembelian</button><button class="btn btn-primary" data-act="new-order">'+ic('plus',16)+' Buat order</button></div></section>'+
  '<div class="perbar"><label class="field" for="f-period">Periode<select id="f-period" data-bind="period">'+Object.keys(PERLABEL).map(k=>'<option value="'+k+'" '+(ui.period===k?'selected':'')+'>'+PERLABEL[k]+'</option>').join('')+'</select></label>'+(ui.period==='custom'?'<label class="field" for="f-from">Dari<input id="f-from" type="date" data-bind="from" value="'+esc(ui.from)+'"></label><label class="field" for="f-to">Sampai<input id="f-to" type="date" data-bind="to" value="'+esc(ui.to)+'"></label>':'')+'</div>'+
  '<section class="stats">'+cards.map(c=>'<button class="stat" data-act="card" data-k="'+c[3]+'"><span class="stat-ic">'+ic(c[0],18)+'</span><span class="stat-v">'+c[2]+'</span><span class="stat-l">'+c[1]+'</span></button>').join('')+'</section>'+
  '<section class="two"><div class="card pad"><div class="sec-head"><h2 class="h2">Nilai order per bulan</h2><span class="sub">6 bulan terakhir</span></div>'+salesChart(act)+'</div>'+
  '<div class="stack"><div class="card pad"><h2 class="h2" style="margin-bottom:12px">Status pembayaran</h2>'+(HPAY()?'<p class="muted">Tidak tersedia untuk peranmu.</p>':stack([{l:'Lunas',n:pay.paid,c:'#9BBFA6'},{l:'Sebagian / DP',n:pay.partial,c:'#B99582'},{l:'Belum bayar',n:pay.unpaid,c:'#EBC8CF'}]))+'</div><div class="card pad"><h2 class="h2" style="margin-bottom:12px">Status pembelian barang</h2>'+stack([{l:'Menunggu dibeli',n:ic1.pending||0,c:'#EBC8CF'},{l:'Belum diterima di China',n:ic1.inprogress||0,c:'#B99582'},{l:'Diterima di China',n:ic1.received||0,c:'#9BBFA6'}])+'</div></div></section>'+
  '<section class="three">'+(HPAY()?'':taskPanel('Tagihan belum lunas',dueOrders.length,dueRows,'due'))+taskPanel('Belum dibeli',pend.length,pendRows,'pending')+taskPanel('Belum diterima di China',prog.length,progRows,'inprogress')+'</section>';
}

/* orders */
function filteredOrders(){
  const q=ui.oQ.trim().toLowerCase();
  const L=db.orders.filter(o=>{
    const inf=info(o);
    if(ui.oPay==='open'){if(!(inf.st==='unpaid'||inf.st==='partial'))return false;}
    else if(ui.oPay!=='all'&&inf.st!==ui.oPay)return false;
    if(ui.oFrom&&o.date<ui.oFrom)return false;
    if(ui.oType!=='all'&&(isTitip(o)?'titip':'beli')!==ui.oType)return false;
    if(ui.oTo&&o.date>ui.oTo)return false;
    if(q){const hay=(o.id+' '+invNo(o)+' '+custName(o.customerId)+' '+o.platform+' '+o.items.map(i=>i.name+' '+i.variant).join(' ')+(isTitip(o)?' titip paket':'')).toLowerCase();if(hay.indexOf(q)<0)return false;}
    return true;
  });
  const key={new:(a,b)=>a.date<b.date?1:a.date>b.date?-1:(a.id<b.id?1:-1),old:(a,b)=>a.date<b.date?-1:a.date>b.date?1:(a.id<b.id?-1:1),total:(a,b)=>info(b).total-info(a).total,due:(a,b)=>info(b).due-info(a).due}[ui.oSort];
  return L.sort(key);
}
function ordersList(){
  if(!db.orders.length)return empty('Belum ada order','Buat order pertama untuk mulai mencatat.','Buat order','new-order');
  const all=filteredOrders();
  if(!all.length)return empty('Tidak ada order yang cocok','Coba ubah kata kunci atau filter.','Reset filter','reset-orders');
  const pg=paged(all,'o');
  return '<div class="card pad"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Order</th><th>Customer</th><th>Barang</th><th class="r">Total</th>'+(HPAY()?'':'<th class="r">Sisa</th><th>Pembayaran</th>')+'<th>Pembelian</th></tr></thead><tbody>'+pg.rows.map(o=>{
    const inf=info(o),pr=progress(o),first=o.items[0];
    return '<tr data-act="open-order" data-id="'+o.id+'"><td data-label="Order"><button class="linkbtn" data-act="open-order" data-id="'+o.id+'">'+o.id+'</button><div class="sub">'+fmtDate(o.date)+'</div></td><td data-label="Customer"><div>'+esc(custName(o.customerId))+'</div><div class="sub">'+(isTitip(o)?'Titip paket':esc(o.platform))+'</div></td><td data-label="Barang"><div>'+inf.qty+' pcs'+(inf.grams>0?' · '+fmtW(inf.grams):'')+'</div><div class="sub">'+esc(first?first.name:'')+(o.items.length>1?' +'+(o.items.length-1):'')+'</div></td><td data-label="Total" class="r num">'+fmtRp(inf.total)+'</td>'+(inf.hide?'':'<td data-label="Sisa" class="r num">'+(!o.cancelled&&inf.due>0?fmtRp(inf.due):'—')+'</td><td data-label="Pembayaran">'+payPill(inf.st)+'</td>')+'<td data-label="Pembelian">'+pill(pr.label,pr.tone)+'</td></tr>';
  }).join('')+'</tbody></table></div>'+pager('o',pg)+'</div>';
}
function pageOrders(){
  return pageHead('Order','Semua order','<button class="btn btn-ghost" data-act="csv-orders">'+ic('copy',16)+' Salin CSV</button><button class="btn btn-primary" data-act="new-order">'+ic('plus',16)+' Buat order</button>')+
  '<div class="filters"><label class="field grow" for="f-oq">Cari<input id="f-oq" type="search" data-bind="oQ" value="'+esc(ui.oQ)+'" placeholder="Order, invoice, customer, atau produk"></label>'+
  '<label class="field" for="f-opay">Pembayaran<select id="f-opay" data-bind="oPay">'+[['all','Semua'],['open','Ada sisa tagihan'],['unpaid','Belum bayar'],['partial','Sebagian / DP'],['paid','Lunas'],['over','Lebih bayar'],['cancelled','Dibatalkan']].map(o=>'<option value="'+o[0]+'" '+(ui.oPay===o[0]?'selected':'')+'>'+o[1]+'</option>').join('')+'</select></label>'+
  '<label class="field" for="f-otype">Jenis<select id="f-otype" data-bind="oType">'+[['all','Semua'],['beli','Jastip beli'],['titip','Titip paket']].map(o=>'<option value="'+o[0]+'" '+(ui.oType===o[0]?'selected':'')+'>'+o[1]+'</option>').join('')+'</select></label>'+'<label class="field" for="f-ofrom">Dari<input id="f-ofrom" type="date" data-bind="oFrom" value="'+esc(ui.oFrom)+'"></label><label class="field" for="f-oto">Sampai<input id="f-oto" type="date" data-bind="oTo" value="'+esc(ui.oTo)+'"></label>'+
  '<label class="field" for="f-osort">Urutkan<select id="f-osort" data-bind="oSort">'+[['new','Terbaru'],['old','Terlama'],['total','Total terbesar'],['due','Sisa terbesar']].map(o=>'<option value="'+o[0]+'" '+(ui.oSort===o[0]?'selected':'')+'>'+o[1]+'</option>').join('')+'</select></label>'+
  '<button class="btn btn-ghost" data-act="reset-orders">Reset filter</button></div><div id="list">'+ordersList()+'</div>';
}
function ordersCsv(){
  const q=s=>'"'+String(s).replace(/"/g,'""')+'"';
  const rows=[['Order','Jenis','Tanggal','Customer','Platform','Qty','Berat (gr)','Total (Rp)','Dibayar (Rp)','Sisa (Rp)','Status pembayaran']];
  filteredOrders().forEach(o=>{const i=info(o);rows.push([o.id,isTitip(o)?'Titip paket':'Jastip beli',o.date,custName(o.customerId),o.platform,i.qty,i.grams||0,i.total,i.paid,i.due,PAYST[i.st][0]]);});
  return rows.map(r=>r.map(q).join(',')).join('\n');
}

/* customers */
function custStats(c){
  const os=db.orders.filter(o=>o.customerId===c.id),act=os.filter(o=>!o.cancelled);
  let total=0,paid=0,due=0;act.forEach(o=>{const i=info(o);total+=i.total;paid+=i.paid;due+=Math.max(i.due,0);});
  return{os,act,total,paid,due};
}
function customersList(){
  const q=ui.cQ.trim().toLowerCase();
  const L=db.customers.filter(c=>(ui.cArch||!c.archived)&&(!q||(c.name+' '+c.wa+' '+c.id+' '+c.city+' '+(c.social?c.social.handle:'')).toLowerCase().indexOf(q)>=0)).sort((a,b)=>a.name.localeCompare(b.name));
  if(!db.customers.length)return empty('Belum ada customer','Tambahkan customer pertama Anda.','Tambah customer','add-customer');
  if(!L.length)return empty('Tidak ada customer yang cocok','Coba kata kunci lain, atau tampilkan yang diarsipkan.','','');
  const pg=paged(L,'c');
  return '<div class="card pad"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Customer</th><th>WhatsApp</th><th class="r">Order</th><th class="r">Total transaksi</th><th class="r">Sisa tagihan</th></tr></thead><tbody>'+pg.rows.map(c=>{const s=custStats(c);return '<tr data-act="open-customer" data-id="'+c.id+'"><td data-label="Customer"><button class="linkbtn" data-act="open-customer" data-id="'+c.id+'">'+esc(c.name)+'</button> '+(c.archived?pill('Arsip','mute'):'')+'<div class="sub">'+c.id+(c.city?' · '+esc(c.city):'')+(c.social&&c.social.handle?' · '+esc(socialText(c)):'')+'</div></td><td data-label="WhatsApp" class="num">'+esc(c.wa)+'</td><td data-label="Order" class="r num">'+s.act.length+'</td><td data-label="Total" class="r num">'+fmtRp(s.total)+'</td><td data-label="Sisa" class="r num">'+(s.due>0?fmtRp(s.due):'—')+'</td></tr>';}).join('')+'</tbody></table></div>'+pager('c',pg)+'</div>';
}
function pageCustomers(){
  return pageHead('Customer','Customers','<button class="btn btn-primary" data-act="add-customer">'+ic('plus',16)+' Tambah customer</button>')+
  '<div class="filters"><label class="field grow" for="f-cq">Cari<input id="f-cq" type="search" data-bind="cQ" value="'+esc(ui.cQ)+'" placeholder="Nama, nomor WhatsApp, atau kota"></label><label class="check" for="f-carch" style="height:42px"><input id="f-carch" type="checkbox" data-bind="cArch" '+(ui.cArch?'checked':'')+'> Tampilkan yang diarsipkan</label></div><div id="list">'+customersList()+'</div>';
}

/* payments */
function paymentsList(){
  const q=ui.pQ.trim().toLowerCase();
  const L=db.payments.filter(p=>(ui.pMethod==='all'||p.method===ui.pMethod)&&(!q||(p.id+' '+p.orderId+' '+custName(p.customerId)+' '+p.note+' '+p.method).toLowerCase().indexOf(q)>=0)).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:(a.id<b.id?1:-1));
  if(!db.payments.length)return empty('Belum ada pembayaran','Catat DP atau pelunasan dari customer.','Catat pembayaran','pay');
  if(!L.length)return empty('Tidak ada pembayaran yang cocok','Ubah kata kunci atau metode pembayaran.','','');
  const net=L.reduce((s,p)=>s+(p.type==='Refund'?-p.amount:p.amount),0),pg=paged(L,'p');
  return '<div class="sumline"><span>Hasil: <strong>'+L.length+'</strong> pembayaran</span><span>Total bersih: <strong class="num">'+fmtRp(net)+'</strong></span></div><div class="card pad"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>ID</th><th>Tanggal</th><th>Customer</th><th>Order</th><th>Tipe</th><th>Metode</th><th class="r">Jumlah</th></tr></thead><tbody>'+pg.rows.map(p=>'<tr data-act="open-order" data-id="'+p.orderId+'"><td data-label="ID">'+p.id+'</td><td data-label="Tanggal">'+fmtDate(p.date)+'</td><td data-label="Customer">'+esc(custName(p.customerId))+(p.note?'<div class="sub">'+esc(p.note)+'</div>':'')+'</td><td data-label="Order"><button class="linkbtn" data-act="open-order" data-id="'+p.orderId+'">'+p.orderId+'</button></td><td data-label="Tipe">'+pill(p.type,p.type==='Refund'?'bad':p.type==='Pelunasan'?'ok':'rose')+'</td><td data-label="Metode">'+esc(p.method)+'</td><td data-label="Jumlah" class="r num"><b'+(p.type==='Refund'?' style="color:var(--bad)"':'')+'>'+(p.type==='Refund'?'-':'')+fmtRp(p.amount)+'</b></td></tr>').join('')+'</tbody></table></div>'+pager('p',pg)+'</div>';
}
function pagePayments(){
  return pageHead('Order','Pembayaran','<button class="btn btn-primary" data-act="pay">'+ic('plus',16)+' Catat pembayaran</button>')+
  '<div class="filters"><label class="field grow" for="f-pq">Cari<input id="f-pq" type="search" data-bind="pQ" value="'+esc(ui.pQ)+'" placeholder="ID pembayaran, order, customer, atau catatan"></label><label class="field" for="f-pm">Metode<select id="f-pm" data-bind="pMethod"><option value="all">Semua</option>'+METHODS.map(m=>'<option '+(ui.pMethod===m?'selected':'')+'>'+m+'</option>').join('')+'</select></label></div><div id="list">'+paymentsList()+'</div>';
}

/* purchasing */
function purItems(){const L=[];db.orders.forEach(o=>{if(o.cancelled)return;o.items.forEach(i=>L.push({o,i}));});return L;}
const FGROUP={pending:['pending'],inprogress:['purchased','processing','shipped'],received:['received'],cancelled:['cancelled']};
function purchasingList(){
  const q=ui.uQ.trim().toLowerCase();
  const L=purItems().filter(x=>(ui.uF==='all'||grp(x.o,x.i)===ui.uF)&&(!q||(x.i.name+' '+x.i.variant+' '+x.o.id+' '+custName(x.o.customerId)+' '+x.o.platform+(isTitip(x.o)?' titip paket':'')).toLowerCase().indexOf(q)>=0)).sort((a,b)=>a.o.date<b.o.date?-1:a.o.date>b.o.date?1:0);
  if(!L.length)return empty('Tidak ada barang di sini','Ubah filter status atau kata kunci.','','');
  const pg=paged(L,'u');
  return '<div class="card pad"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Barang</th><th>Customer</th><th>Platform</th><th class="r">Qty</th><th class="r">Harga</th><th>Beli aktual (¥ atau Rp)</th><th class="w-act">Status</th></tr></thead><tbody>'+pg.rows.map(x=>{const i=x.i,key=x.o.id+'|'+i.id;return '<tr><td data-label="Barang"><div><strong>'+esc(i.name)+'</strong>'+(isTitip(x.o)?' '+pill('Titip','sand'):'')+(i.link?' <a href="'+esc(i.link)+'" target="_blank" rel="noopener" aria-label="Buka link produk" style="color:var(--mocha)">'+ic('link',14)+'</a>':'')+'</div><div class="sub">'+esc(i.variant)+'</div></td><td data-label="Customer"><div>'+esc(custName(x.o.customerId))+'</div><button class="linkbtn" data-act="open-order" data-id="'+x.o.id+'">'+x.o.id+'</button></td><td data-label="Platform">'+(isTitip(x.o)?'Titip paket':esc(x.o.platform))+'</td><td data-label="Qty" class="r num">'+i.qty+'</td><td data-label="Harga" class="r num">'+(isTitip(x.o)?(x.o.wmode==='order'?'':fmtW(i.grams||0)+'/pcs')+(i.rmb>0?'<div class="sub">'+priceTxt(i)+(isIdr(i)?'':' · '+fmtRp(i.rmb*(x.o.rate||0)))+'</div>':''):priceTxt(i))+'</td><td data-label="Beli aktual">'+(isTitip(x.o)?'—':'<input id="act-'+i.id+'" type="text" inputmode="decimal" autocomplete="off" data-actual="'+key+'" value="'+(i.actual==null?'':i.actual)+'" placeholder="'+(isIdr(i)?'Rp':'¥')+'" aria-label="Harga beli aktual '+esc(i.name)+(isIdr(i)?' dalam rupiah':' dalam yuan')+'">')+'</td><td data-label="Status"><select id="st-'+i.id+'" data-status="'+key+'" aria-label="Status '+esc(i.name)+'">'+Object.keys(isTitip(x.o)?STT:ST).map(k=>'<option value="'+k+'" '+(i.status===k?'selected':'')+'>'+stOf(x.o,k)[0]+'</option>').join('')+'</select></td></tr>';}).join('')+'</tbody></table></div>'+pager('u',pg)+'</div>';
}
function pagePurchasing(){
  const all=purItems(),cnt=k=>k==='all'?all.length:all.filter(x=>grp(x.o,x.i)===k).length;
  const chips=[['all','Semua'],['pending','Menunggu dibeli'],['inprogress','Sedang berjalan'],['received','Diterima'],['cancelled','Dibatalkan']];
  return pageHead('Pembelian','Daftar pembelian','')+
  '<div class="chips" role="group" aria-label="Filter status">'+chips.map(c=>'<button class="chip" data-act="pur-filter" data-v="'+c[0]+'" aria-pressed="'+(ui.uF===c[0])+'">'+c[1]+'<b>'+cnt(c[0])+'</b></button>').join('')+'</div>'+
  '<div class="filters"><label class="field grow" for="f-uq">Cari<input id="f-uq" type="search" data-bind="uQ" value="'+esc(ui.uQ)+'" placeholder="Produk, order, atau customer"></label></div><p class="hint" style="margin-bottom:12px">Status dikelola per barang. Barang yang dibatalkan otomatis keluar dari total order. Pada titip paket, Menunggu tiba berarti barang customer belum sampai ke kita.</p><div id="list">'+purchasingList()+'</div>';
}

/* order form */
const WMODES=[['batch','Per paket (saat packing)','Barang ditimbang saat dipacking, hanya yang dicentang di paket itu. Cocok jika customer kirim terpisah atau menambah pesanan belakangan. Biaya berat masuk invoice setiap paket selesai ditimbang.'],['order','Satu kali per invoice','Seluruh barang order ditimbang sekaligus setelah semua sampai, di detail order.'],['none','Tanpa ongkos berat','Tidak ada penimbangan dan tidak ada biaya berat atau volume. Cocok untuk barang yang ongkirnya sudah termasuk atau tidak ditagih.']];
const wmOf=d=>d.noWeight?'none':(d.wmode==='order'?(d.wbatch?'batch':'order'):'');
function freshDraft(){return{id:null,type:'beli',wmode:'order',wbatch:true,noWeight:false,weighG:null,billGoods:true,rateKg:db.settings.rateKg,rate100:db.settings.rate100,volDiv:db.settings.volDiv,volRateKg:db.settings.volRateKg,volRate100:db.settings.volRate100,volRateL:db.settings.volRateL,custText:'',custId:null,newWa:'',newCity:'',date:todayISO(),platform:'Taobao',rate:db.settings.rate,feePct:db.settings.feePct,extra:'',note:'',dp:'',dpMethod:'Transfer BCA',items:[newItem()]};}
function newItem(cur){return{id:uid(),name:'',variant:'',link:'',ref:'',vol:false,dl:'',dw:'',dh:'',grams:'',qty:1,rmb:'',cur:cur==='IDR'?'IDR':'CNY',status:'pending',actual:null,boughtOn:null};}
function draftFromOrder(o,dup){
  const c=custById(o.customerId);
  return{id:dup?null:o.id,type:o.type||'beli',wmode:dup?'order':(o.wmode==='order'?'order':'item'),wbatch:dup?true:o.wbatch===true,noWeight:dup?false:o.noWeight===true,weighG:dup?null:(o.weighG==null?null:o.weighG),billGoods:dup?true:o.billGoods===true,rateKg:dup?db.settings.rateKg:(o.rateKg||0),rate100:dup?db.settings.rate100:(o.rate100||0),volDiv:dup?db.settings.volDiv:(o.volDiv||db.settings.volDiv),volRateKg:dup?db.settings.volRateKg:(o.volRateKg||0),volRate100:dup?db.settings.volRate100:(o.volRate100||0),volRateL:dup?db.settings.volRateL:(o.volRateL||0),custText:c?custLabel(c):'',custId:o.customerId,newWa:'',newCity:'',date:dup?todayISO():o.date,platform:o.platform,rate:dup?db.settings.rate:o.rate,feePct:dup?db.settings.feePct:o.feePct,extra:o.extra||'',note:o.note||'',dp:'',dpMethod:'Transfer BCA',items:o.items.map(i=>({id:dup?uid():i.id,name:i.name,variant:i.variant,link:i.link||'',ref:i.ref||'',vol:!!i.vol,dl:i.dl||'',dw:i.dw||'',dh:i.dh||'',grams:i.grams||'',qty:i.qty,rmb:i.rmb,cur:i.cur==='IDR'?'IDR':'CNY',status:dup?'pending':i.status,actual:dup?null:i.actual,boughtOn:dup?null:i.boughtOn}))};
}
function draftOrder(){const d=draft;return{type:d.type,wmode:d.wmode,wbatch:d.wbatch===true,noWeight:d.noWeight===true,weighG:d.weighG,billGoods:d.billGoods===true,rate:num(d.rate),feePct:num(d.feePct),rateKg:num(d.rateKg),rate100:num(d.rate100),cap:true,volDiv:num(d.volDiv)||6000,volRateKg:num(d.volRateKg),volRate100:num(d.volRate100),volRateL:num(d.volRateL)};}
function draftTotals(){
  const items=draft.items.map(i=>({status:i.status,qty:num(i.qty),rmb:num(i.rmb),cur:i.cur,grams:num(i.grams),vol:i.vol,dl:num(i.dl),dw:num(i.dw),dh:num(i.dh)}));
  const T=calcT(draftOrder(),items,Math.round(num(draft.extra)),draft.id?packOf(draft.id):0);T.rate=num(draft.rate);return T;
}
function itemRow(it,i){return (draft.type==='titip'?itemRowTitip(it,i):itemRowBeli(it,i))+'<div class="add-below"><button type="button" class="btn btn-soft sm" data-act="add-item" data-after="'+i+'">'+ic('plus',16)+' Tambah barang di bawah ini</button></div>';}
function itemRowTitip(it,i){
  const n=draft.items.length,p='it-'+it.id+'-';
  return '<div class="item"><div class="item-top"><span class="item-n">Barang '+(i+1)+'</span>'+(n>1?'<button type="button" class="icon-btn sm" data-act="rm-item" data-i="'+i+'" aria-label="Hapus barang '+(i+1)+'">'+ic('trash',16)+'</button>':'')+'</div><div class="item-grid">'+
  '<label class="field f-name" for="'+p+'name">Nama barang<input id="'+p+'name" data-item="name" data-i="'+i+'" value="'+esc(it.name)+'" placeholder="mis. Pakaian set"></label>'+
  '<label class="field f-var" for="'+p+'variant">Variasi atau keterangan<input id="'+p+'variant" data-item="variant" data-i="'+i+'" value="'+esc(it.variant)+'" placeholder="mis. Campur, ukuran M"></label>'+
  '<label class="field f-link" for="'+p+'ref">Nomor resi toko (opsional)<input id="'+p+'ref" data-item="ref" data-i="'+i+'" value="'+esc(it.ref||'')+'" placeholder="nomor resi dari toko"></label>'+
  '<label class="field f-qty" for="'+p+'qty">Qty<input id="'+p+'qty" data-item="qty" data-i="'+i+'" type="number" min="1" step="1" inputmode="numeric" value="'+esc(it.qty)+'"></label>'+
  (draft.type==='titip'&&draft.wmode!=='order'?'<label class="field f-rmb" for="'+p+'grams">Gram/pcs<input id="'+p+'grams" data-item="grams" data-i="'+i+'" type="text" inputmode="decimal" autocomplete="off" value="'+esc(it.grams)+'"></label>':'')+
  '<label class="field f-rmb" for="'+p+'cur">Mata uang harga<select id="'+p+'cur" data-item="cur" data-i="'+i+'"><option value="CNY"'+(it.cur==='IDR'?'':' selected')+'>¥ Yuan</option><option value="IDR"'+(it.cur==='IDR'?' selected':'')+'>Rp Rupiah</option></select></label>'+'<label class="field f-rmb" for="'+p+'rmb">Harga '+(it.cur==='IDR'?'Rp':'¥')+'/pcs (kosong = dibeli customer)<input id="'+p+'rmb" data-item="rmb" data-i="'+i+'" type="text" inputmode="decimal" autocomplete="off" value="'+esc(it.rmb)+'"></label>'+
  '<div class="f-sum"><span class="sub">Harga/pcs (Rp)</span><strong class="num" data-rp="'+i+'">'+fmtRp(unitRp(it,draft.rate))+'</strong></div>'+
  (draft.type==='titip'&&draft.wmode!=='order'?'<div class="f-sum"><span class="sub">Berat total</span><strong class="num" data-sub="'+i+'">'+fmtW(num(it.qty)*num(it.grams))+'</strong></div>':'')+
  '<div class="f-sum"><span class="sub">Harga barang (ditagih)</span><strong class="num" data-val="'+i+'">'+lineTxt(it,draft.rate)+'</strong></div>'+(draft.noWeight?'':volUI(it,i,p))+'</div></div>';
}
function volUI(it,i,p){
  let h='<label class="check f-vol" for="'+p+'vol"><input id="'+p+'vol" type="checkbox" data-item="vol" data-i="'+i+'" '+(it.vol?'checked':'')+'> Hitung volume juga (barang besar atau berkotak)</label>';
  if(it.vol){['dl:Panjang (cm)','dw:Lebar (cm)','dh:Tinggi (cm)'].forEach(x=>{const a=x.split(':');h+='<label class="field f-rmb" for="'+p+a[0]+'">'+a[1]+'<input id="'+p+a[0]+'" data-item="'+a[0]+'" data-i="'+i+'" type="text" inputmode="decimal" autocomplete="off" value="'+esc(it[a[0]])+'"></label>';});h+='<div class="f-sum"><span class="sub">'+((draft.wmode==='order'&&num(draft.volRateL)>0)?'Volume':'Berat volume')+'</span><strong class="num" data-vk="'+i+'">'+volTxt(it)+'</strong></div>';}
  return h;
}
function itemRowBeli(it,i){
  const n=draft.items.length,p='it-'+it.id+'-';
  return '<div class="item"><div class="item-top"><span class="item-n">Barang '+(i+1)+'</span>'+(n>1?'<button type="button" class="icon-btn sm" data-act="rm-item" data-i="'+i+'" aria-label="Hapus barang '+(i+1)+'">'+ic('trash',16)+'</button>':'')+'</div><div class="item-grid">'+
  '<label class="field f-name" for="'+p+'name">Nama produk<input id="'+p+'name" data-item="name" data-i="'+i+'" value="'+esc(it.name)+'" placeholder="mis. Tas bahu kulit mini"></label>'+
  '<label class="field f-var" for="'+p+'variant">Variasi, warna, ukuran<input id="'+p+'variant" data-item="variant" data-i="'+i+'" value="'+esc(it.variant)+'" placeholder="mis. Krem, ukuran S"></label>'+
  '<label class="field f-link" for="'+p+'link">Link produk (opsional)<input id="'+p+'link" data-item="link" data-i="'+i+'" type="url" inputmode="url" value="'+esc(it.link)+'" placeholder="https://item.taobao.com/..."></label>'+
  '<label class="field f-qty" for="'+p+'qty">Qty<input id="'+p+'qty" data-item="qty" data-i="'+i+'" type="number" min="1" step="1" inputmode="numeric" value="'+esc(it.qty)+'"></label>'+
  '<label class="field f-rmb" for="'+p+'cur">Mata uang harga<select id="'+p+'cur" data-item="cur" data-i="'+i+'"><option value="CNY"'+(it.cur==='IDR'?'':' selected')+'>¥ Yuan</option><option value="IDR"'+(it.cur==='IDR'?' selected':'')+'>Rp Rupiah</option></select></label>'+'<label class="field f-rmb" for="'+p+'rmb">Harga ('+(it.cur==='IDR'?'Rp':'¥')+')<input id="'+p+'rmb" data-item="rmb" data-i="'+i+'" type="text" inputmode="decimal" autocomplete="off" value="'+esc(it.rmb)+'"></label>'+
  '<div class="f-sum"><span class="sub">Harga/pcs (Rp)</span><strong class="num" data-rp="'+i+'">'+fmtRp(unitRp(it,draft.rate))+'</strong></div><div class="f-sub"><span class="sub">Subtotal</span><strong class="num" data-sub="'+i+'">'+lineTxt(it,draft.rate)+'</strong></div>'+(draft.noWeight?'':volUI(it,i,p))+'</div></div>';
}
function sumHtml(){
  const T=draftTotals(),dp=draft.id?0:Math.round(num(draft.dp)),o=draftOrder(),tt=draft.type==='titip';
  return '<h2 class="h2">Ringkasan</h2><div class="sumrows num"><div><span class="muted">Jumlah barang</span><span>'+T.qty+' pcs</span></div>'+(tt&&!T.wo?'<div><span class="muted">Total berat</span><span>'+fmtW(T.grams)+'</span></div>':'')+(tt&&!T.bill&&(T.rmb>0||T.idr>0)?'<div><span class="muted">Nilai barang (info)</span><span>'+(T.rmb>0?fmtY(T.rmb)+' · ':'')+fmtRp(T.val)+'</span></div>':'')+feeRows(o,T).map(r=>'<div><span class="muted">'+esc(r[0])+'</span><span>'+r[1]+'</span></div>').join('')+'<div class="tot"><span>Total order</span><span>'+fmtRp(T.total)+'</span></div>'+(dp>0?'<div><span class="muted">DP diterima</span><span>-'+fmtRp(dp)+'</span></div><div class="due"><span>Sisa tagihan</span><span>'+fmtRp(T.total-dp)+'</span></div>':'')+'</div>'+(()=>{const n=draft.items.filter(x=>x.cur!=='IDR'&&num(x.rmb)>=20000).length;return n?'<div class="hint" style="border-left:3px solid var(--mocha);padding:8px 12px;margin:10px 0;background:var(--blush-soft,#F7E5E8);border-radius:10px"><b>Periksa mata uang.</b> Ada '+n+' barang berharga ¥ 20.000 atau lebih. Kalau itu harga Rupiah, ubah Mata uang harganya, atau klik Semua harga Rp di bagian Barang.</div>':'';})()+'<div class="stack"><button class="btn btn-primary" type="submit">'+ic('check',16)+(draft.id?' Simpan perubahan':' Simpan order')+'</button><button class="btn btn-ghost" type="button" data-act="cancel-form">Batal</button></div>';
}
function pageNewOrder(){
  const d=draft,ed=!!d.id,leg=d.type==='titip'&&d.wmode!=='order',wo=d.wmode==='order';
  return pageHead(ed?'Edit order':'Order baru',ed?esc(d.id):'Buat order','')+
  '<form id="orderForm" novalidate autocomplete="off"><div id="formErr" class="err" role="alert" hidden style="margin-bottom:14px"></div><div class="formgrid"><div class="stack">'+
  '<section class="card pad"><h2 class="h2" style="margin-bottom:12px">Customer dan order</h2><div class="stack"><div><div class="h3">Jenis order</div><div class="seg" role="group" aria-label="Jenis order"><button type="button" data-act="set-type" data-v="beli" aria-pressed="'+(d.type!=='titip')+'" '+(ed?'disabled':'')+'>Jastip beli</button><button type="button" data-act="set-type" data-v="titip" aria-pressed="'+(d.type==='titip')+'" '+(ed?'disabled':'')+'>Titip paket</button></div><p class="hint" style="margin-top:6px">'+(d.type==='titip'?(d.wmode==='order'?'Berat tidak diisi sekarang, ditimbang setelah barang sampai di Indonesia. ':'Fee dihitung dari total berat. ')+'Barang yang kamu belikan diisi harga ¥ (ikut ditagih), barang yang dibeli customer sendiri tanpa harga.':'Kita membelikan barang di China. Harga dari kurs dan fee persen. Volume boleh dihitung per barang (opsional).'+(d.wmode==='order'?' Biaya berat ditagih di invoice akhir setelah ditimbang di Indonesia.':''))+'</p></div>'+((d.type==='titip'&&d.wmode==='item')?'':'<div><div class="h3">Penimbangan</div><div class="seg" role="group" aria-label="Penimbangan">'+WMODES.filter(m=>m[0]!=='none'||d.type!=='titip').map(m=>'<button type="button" data-act="set-wm" data-v="'+m[0]+'" aria-pressed="'+(wmOf(d)===m[0])+'">'+m[1]+'</button>').join('')+'</div><p class="hint" style="margin-top:6px">'+(WMODES.find(m=>m[0]===wmOf(d))||[0,0,''])[2]+'</p></div>')+'<label class="field" for="f-cust">Customer<input id="f-cust" data-draft="custText" list="custlist" value="'+esc(d.custText)+'" placeholder="Ketik nama atau nomor WhatsApp"><span class="hint" id="custHint"></span></label><datalist id="custlist">'+db.customers.filter(c=>!c.archived).map(c=>'<option value="'+esc(custLabel(c))+'"></option>').join('')+'</datalist>'+
  '<div class="row2" id="newCust" hidden><label class="field" for="f-newwa">WhatsApp customer baru<input id="f-newwa" data-draft="newWa" type="tel" inputmode="tel" value="'+esc(d.newWa)+'" placeholder="08xx-xxxx-xxxx"></label><label class="field" for="f-newcity">Kota<input id="f-newcity" data-draft="newCity" value="'+esc(d.newCity)+'"></label></div>'+
  '<div class="row4"><label class="field" for="f-date">Tanggal order<input id="f-date" data-draft="date" type="date" value="'+esc(d.date)+'"></label><label class="field" for="f-platform">Platform / toko asal<select id="f-platform" data-draft="platform">'+PLATFORMS.map(p=>'<option '+(d.platform===p?'selected':'')+'>'+p+'</option>').join('')+'</select></label>'+(leg?'<label class="field" for="f-rkg">Tarif per 1 kg (Rp)<input id="f-rkg" data-draft="rateKg" type="number" min="0" step="any" inputmode="numeric" value="'+esc(d.rateKg)+'"></label><label class="field" for="f-r100">Tarif per 100 gr (Rp)<input id="f-r100" data-draft="rate100" type="number" min="0" step="any" inputmode="numeric" value="'+esc(d.rate100)+'"></label>':''+(wo?'':'<label class="field" for="f-rate">Kurs (Rp per ¥)<input id="f-rate" data-draft="rate" type="text" inputmode="decimal" autocomplete="off" value="'+esc(d.rate)+'"></label>')+'<label class="field" for="f-fee">Fee jastip (%)<input id="f-fee" data-draft="feePct" type="text" inputmode="decimal" autocomplete="off" value="'+esc(d.feePct)+'"></label>')+'</div>'+(leg?'<div class="row2"><label class="field" for="f-rate">Kurs (Rp per ¥)<input id="f-rate" data-draft="rate" type="text" inputmode="decimal" autocomplete="off" value="'+esc(d.rate)+'"></label><label class="field" for="f-fee">Fee jastip untuk barang yang dibelikan (%)<input id="f-fee" data-draft="feePct" type="text" inputmode="decimal" autocomplete="off" value="'+esc(d.feePct)+'"></label></div><p class="hint">Barang yang kamu belikan: isi harga ¥, otomatis dirupiahkan dan ikut ditagih plus fee persen. Barang yang dibeli customer sendiri: kosongkan harganya, hanya kena fee berat.</p>':'')+(wo?'<details class="adv"><summary>Kurs Rp '+Number(d.rate||0).toLocaleString('id-ID')+' per ¥ · berat Rp '+Number(d.rateKg||0).toLocaleString('id-ID')+'/kg dan Rp '+Number(d.rate100||0).toLocaleString('id-ID')+'/100 gr · volume Rp '+Number(d.volRateL||0).toLocaleString('id-ID')+'/liter. Otomatis dari Pengaturan. <b>Ubah khusus order ini</b></summary><div class="row3" style="margin-top:10px">'+'<label class="field" for="f-rate">Kurs (Rp per ¥)<input id="f-rate" data-draft="rate" type="text" inputmode="decimal" autocomplete="off" value="'+esc(d.rate)+'"></label><label class="field" for="f-wkg">Tarif berat per 1 kg (Rp)<input id="f-wkg" data-draft="rateKg" type="number" min="0" step="any" inputmode="numeric" value="'+esc(d.rateKg)+'"></label><label class="field" for="f-w100">Tarif berat per 100 gr (Rp)<input id="f-w100" data-draft="rate100" type="number" min="0" step="any" inputmode="numeric" value="'+esc(d.rate100)+'"></label></div><div class="row2"><label class="field" for="f-vl">Tarif volume per liter (Rp)<input id="f-vl" data-draft="volRateL" type="number" min="0" step="any" inputmode="numeric" value="'+esc(d.volRateL)+'"></label></div></details>':'')+(wo?'':'<div class="row3"><label class="field" for="f-vdiv">Pembagi volume<input id="f-vdiv" data-draft="volDiv" type="number" min="1" step="any" inputmode="numeric" value="'+esc(d.volDiv)+'"></label><label class="field" for="f-vkg">Tarif volume per 1 kg (Rp)<input id="f-vkg" data-draft="volRateKg" type="number" min="0" step="any" inputmode="numeric" value="'+esc(d.volRateKg)+'"></label><label class="field" for="f-v100">Tarif volume per 100 gr (Rp)<input id="f-v100" data-draft="volRate100" type="number" min="0" step="any" inputmode="numeric" value="'+esc(d.volRate100)+'"></label></div>')+(wo?'<p class="hint">Berat tidak diisi per barang. Setelah barang sampai di Indonesia dan sebelum packing, berat seluruh barang dalam satu invoice ditimbang dan diisi di detail order. Biaya berat dan biaya volume baru ditagih di invoice akhir, bersama ongkir kurir dan packing jika ada. Sisa gram dihitung per 100 gr sampai 700 gr, sisa di atas 700 gr dihitung 1 kg. Volume = panjang × lebar × tinggi (cm) ÷ 1.000 menjadi liter, dikali tarif volume per liter, hanya untuk barang yang dicentang volume (opsional).</p>':'<p class="hint">Sisa gram dihitung per 100 gr sampai 700 gr, sisa di atas 700 gr dihitung 1 kg. Berat volume = panjang × lebar × tinggi (cm) ÷ pembagi. Hanya dipakai untuk barang yang dicentang volume, lalu dijumlahkan ke tagihan. Opsional per barang: centang "Hitung volume" di barang yang besar atau berkotak.</p>')+'</div></section>'+
  '<section class="card pad"><div class="sec-head"><h2 class="h2">Barang</h2><div class="qa"><button type="button" class="btn btn-ghost sm" data-act="all-cur" data-cur="IDR">Semua harga Rp</button><button type="button" class="btn btn-ghost sm" data-act="all-cur" data-cur="CNY">Semua harga ¥</button><button type="button" class="btn btn-soft sm" data-act="add-item">'+ic('plus',16)+' Tambah barang</button></div></div><div id="items">'+d.items.map(itemRow).join('')+'</div></section>'+
  '<section class="card pad"><h2 class="h2" style="margin-bottom:12px">Biaya dan catatan</h2><div class="stack"><div class="row2"><label class="field" for="f-extra">Biaya tambahan (Rp)<input id="f-extra" data-draft="extra" type="number" min="0" step="1" inputmode="numeric" value="'+esc(d.extra)+'" placeholder="mis. ongkir lokal"></label>'+(ed?'':'<label class="field" for="f-dp">DP diterima (Rp, opsional)<input id="f-dp" data-draft="dp" type="number" min="0" step="1" inputmode="numeric" value="'+esc(d.dp)+'"></label>')+'</div>'+(ed?'':'<label class="field" for="f-dpm">Metode DP<select id="f-dpm" data-draft="dpMethod">'+METHODS.map(m=>'<option '+(d.dpMethod===m?'selected':'')+'>'+m+'</option>').join('')+'</select></label>')+'<label class="field" for="f-note">Catatan<textarea id="f-note" data-draft="note" placeholder="Catatan untuk order ini">'+esc(d.note)+'</textarea></label></div></section></div>'+
  '<aside><div class="card pad sticky stack" id="sum">'+sumHtml()+'</div></aside></div></form>';
}
function matchCust(){
  const v=draft.custText.trim().toLowerCase();let c=null;
  if(v){c=db.customers.find(x=>!x.archived&&custLabel(x).toLowerCase()===v)||null;if(!c){const same=db.customers.filter(x=>!x.archived&&x.name.toLowerCase()===v);if(same.length===1)c=same[0];}}
  draft.custId=c?c.id:null;
  const hint=$('#custHint'),nc=$('#newCust');
  if(hint)hint.textContent=c?'Customer terdaftar ('+c.id+(c.city?', '+c.city:'')+')':v?'Customer baru. Isi nomor WhatsApp di bawah.':'Ketik untuk mencari, atau tulis nama baru.';
  if(nc)nc.hidden=!(v&&!c);
}
function updateSum(){const s=$('#sum');if(s)s.innerHTML=sumHtml();}
function saveOrder(){
  const d=draft,errs=[],name=d.custText.trim(),c=d.custId?custById(d.custId):null;
  if(!name)errs.push('Pilih atau ketik nama customer.');
  if(!c&&name){
    if(!d.newWa.trim())errs.push('Customer baru perlu nomor WhatsApp.');
    else{const ex=db.customers.find(x=>digits(x.wa)===digits(d.newWa));if(ex)errs.push('Nomor WhatsApp ini sudah terdaftar atas nama '+ex.name+'. Pilih customer tersebut.');}
  }
  if(!d.date)errs.push('Tanggal order wajib diisi.');
  const tt=d.type==='titip',wo=d.wmode==='order';if(tt||wo){if(num(d.rateKg)<0||num(d.rate100)<0)errs.push('Tarif tidak boleh negatif.');else if(!(num(d.rateKg)>0||num(d.rate100)>0))errs.push('Isi tarif berat per 1 kg atau per 100 gr.');}if(tt){if(d.items.some(x=>x.cur!=='IDR'&&num(x.rmb)>0)&&!(num(d.rate)>0))errs.push('Isi kurs untuk menampilkan harga dalam Rupiah.');}else if(!(num(d.rate)>0))errs.push('Kurs harus lebih dari 0.');
  if(num(d.feePct)<0)errs.push('Fee jastip tidak boleh negatif.');
  if(num(d.volRateKg)<0||num(d.volRate100)<0)errs.push('Tarif volume tidak boleh negatif.');
  if(d.items.some(x=>x.vol)&&d.noWeight!==true){if(wo){if(!(num(d.volRateL)>0))errs.push('Isi tarif volume per liter.');}else{if(!(num(d.volDiv)>0))errs.push('Pembagi volume harus lebih dari 0.');if(!(num(d.volRateKg)>0||num(d.volRate100)>0))errs.push('Isi tarif volume per 1 kg atau per 100 gr.');}}
  if(num(d.extra)<0)errs.push('Biaya tambahan tidak boleh negatif.');
  d.items.forEach((it,i)=>{const n=i+1;if(!it.name.trim())errs.push('Barang '+n+': isi nama produk.');const q=num(it.qty);if(!(q>=1&&Math.floor(q)===q))errs.push('Barang '+n+': qty minimal 1 dan bilangan bulat.');if(d.type==='titip'){if(!wo&&!(num(it.grams)>0))errs.push('Barang '+n+': isi berat per pcs dalam gram.');if(it.vol&&!(num(it.dl)>0&&num(it.dw)>0&&num(it.dh)>0))errs.push('Barang '+n+': isi panjang, lebar, dan tinggi dalam cm untuk volume.');if(num(it.rmb)<0)errs.push('Barang '+n+': harga tidak boleh negatif.');}else{if(!(num(it.rmb)>0))errs.push('Barang '+n+': isi harga dalam ¥.');if(it.vol&&!(num(it.dl)>0&&num(it.dw)>0&&num(it.dh)>0))errs.push('Barang '+n+': isi panjang, lebar, dan tinggi dalam cm untuk volume.');}});
  const T=draftTotals(),dp=d.id?0:Math.round(num(d.dp));
  if(dp<0)errs.push('DP tidak boleh negatif.');
  if(dp>T.total)errs.push('DP melebihi total order ('+fmtRp(T.total)+').');
  if(errs.length){showErr(errs);return;}
  let cid=c?c.id:null,cname=c?c.name:name;
  if(!c){const nc={id:newCustId(),name,wa:d.newWa.trim(),city:d.newCity.trim(),address:'',note:'',created:todayISO(),archived:false};db.customers.push(nc);cid=nc.id;logEvt('Customer baru: '+nc.name);}
  const items=d.items.map(it=>({id:it.id,name:it.name.trim(),variant:it.variant.trim(),link:(it.link||'').trim(),ref:(it.ref||'').trim(),vol:!!it.vol,dl:it.vol?num(it.dl):0,dw:it.vol?num(it.dw):0,dh:it.vol?num(it.dh):0,qty:Math.round(num(it.qty)),rmb:num(it.rmb),cur:it.cur==='IDR'?'IDR':'CNY',grams:(tt&&!wo)?num(it.grams):0,actual:it.actual==null?null:it.actual,boughtOn:it.boughtOn||null,status:it.status||'pending'}));
  let saved;
  if(d.id){
    saved=orderById(d.id);const before=totals(saved).total;
    Object.assign(saved,{customerId:cid,date:d.date,platform:d.platform,rate:num(d.rate),feePct:num(d.feePct),rateKg:(tt||wo)?num(d.rateKg):0,rate100:(tt||wo)?num(d.rate100):0,cap:true,wmode:wo?'order':'item',wbatch:wo&&d.wbatch===true,noWeight:!tt&&!wo&&d.noWeight===true,billGoods:d.billGoods===true,volDiv:num(d.volDiv)||6000,volRateKg:num(d.volRateKg),volRate100:num(d.volRate100),volRateL:num(d.volRateL),extra:Math.round(num(d.extra)),note:d.note.trim(),items});
    const after=totals(saved).total;
    hist(saved,before===after?'Order diedit':'Order diedit (total '+fmtRp(before)+' menjadi '+fmtRp(after)+')');logEvt(saved.id+' diedit',saved.id);
    db.payments.forEach(p=>{if(p.orderId===saved.id)p.customerId=cid;});
  }else{
    saved={id:newOrdId(),type:tt?'titip':'beli',customerId:cid,date:d.date,platform:d.platform,rate:num(d.rate),feePct:num(d.feePct),rateKg:(tt||wo)?num(d.rateKg):0,rate100:(tt||wo)?num(d.rate100):0,cap:true,wmode:wo?'order':'item',wbatch:wo&&d.wbatch===true,noWeight:!tt&&!wo&&d.noWeight===true,billGoods:d.billGoods===true,volDiv:num(d.volDiv)||6000,volRateKg:num(d.volRateKg),volRate100:num(d.volRate100),volRateL:num(d.volRateL),extra:Math.round(num(d.extra)),note:d.note.trim(),cancelled:false,weighG:null,weighAt:null,items,history:[]};
    hist(saved,tt?'Order titip paket dibuat':'Order dibuat');db.orders.push(saved);logEvt('Order baru '+saved.id+' dari '+cname,saved.id);
    if(dp>0)addPayment(saved,dp,'DP',d.date,d.dpMethod,'');
  }
  if(!d.id&&d.fromReq&&db.catReq.some(x=>x.id===d.fromReq)){reqSet(d.fromReq,'diproses',saved.id);}
  saveDB();toast(d.id?'Perubahan tersimpan':'Order '+saved.id+' tersimpan');
  draft=null;ui.modal={type:'order',id:saved.id};go('orders');
}

/* ---------- modals ---------- */
const closeBtn='<button type="button" class="icon-btn" data-act="close-modal" aria-label="Tutup">'+ic('x')+'</button>';
function modalOrder(m){
  const o=orderById(m.id);if(!o)return modalGone();
  const c=custById(o.customerId),inf=info(o),pr=progress(o),pays=db.payments.filter(p=>p.orderId===o.id).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:(a.id<b.id?-1:1));
  return '<div class="modal wide" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1"><div class="mh"><div><div class="eyebrow">Order · '+invNo(o)+'</div><h1 id="mt" class="mt">'+o.id+'</h1><div class="muted">'+(c?'<button class="linkbtn" data-act="open-customer" data-id="'+c.id+'">'+esc(c.name)+'</button>':'—')+' · '+fmtDate(o.date)+' · '+esc(o.platform)+'</div></div>'+closeBtn+'</div><div class="mb">'+
  '<div class="pills">'+(isTitip(o)?pill('Titip paket','sand'):'')+payPill(inf.st)+pill(pr.label,pr.tone)+'</div>'+
  '<div><div class="h3">Barang</div><div class="tbl-wrap"><table class="tbl">'+(isTitip(o)?(o.wmode==='order'?'<thead><tr><th>Barang</th><th class="r">Qty</th><th class="r">Harga/pcs</th><th class="w-act">Status</th></tr></thead>':'<thead><tr><th>Barang</th><th class="r">Qty</th><th class="r">Berat/pcs</th><th class="r">Berat total</th><th class="r">Harga/pcs</th><th class="w-act">Status</th></tr></thead>'):'<thead><tr><th>Produk</th><th class="r">Qty</th><th class="r">Harga</th><th class="r">Subtotal</th><th class="w-act">Status pembelian</th></tr></thead>')+'<tbody>'+o.items.map(i=>'<tr><td data-label="Produk"><div class="'+(i.status==='cancelled'?'strike':'')+'"><strong>'+esc(i.name)+'</strong>'+(i.link?' <a href="'+esc(i.link)+'" target="_blank" rel="noopener" aria-label="Buka link produk" style="color:var(--mocha)">'+ic('link',14)+'</a>':'')+'</div><div class="sub">'+esc(i.variant)+(isTitip(o)&&i.ref?' · resi '+esc(i.ref):'')+(i.vol?' · volume '+i.dl+'×'+i.dw+'×'+i.dh+' cm':'')+'</div></td><td data-label="Qty" class="r num">'+i.qty+'</td>'+(isTitip(o)?(o.wmode==='order'?'':'<td data-label="Berat/pcs" class="r num">'+fmtW(i.grams||0)+'</td><td data-label="Berat total" class="r num">'+fmtW(i.qty*(i.grams||0))+'</td>')+'<td data-label="Harga/pcs" class="r num">'+(i.rmb>0?priceTxt(i)+(isIdr(i)?'':'<div class="sub">'+fmtRp(i.rmb*(o.rate||0))+'</div>'):'—')+'</td>':'<td data-label="Harga" class="r num">'+priceTxt(i)+'</td><td data-label="Subtotal" class="r num">'+(isIdr(i)?fmtRp(i.qty*i.rmb):fmtY(i.qty*i.rmb))+'</td>')+'<td data-label="Status"><select id="ms-'+i.id+'" data-status="'+o.id+'|'+i.id+'" aria-label="Status '+esc(i.name)+'">'+Object.keys(isTitip(o)?STT:ST).map(k=>'<option value="'+k+'" '+(i.status===k?'selected':'')+'>'+stOf(o,k)[0]+'</option>').join('')+'</select></td></tr>').join('')+'</tbody></table></div></div>'+
  weighBox(o,inf)+'<div class="two-col"><div class="box"><div class="h3">Rincian tagihan</div><div class="sumrows num">'+(isTitip(o)?(o.wmode==='order'?'':'<div><span class="muted">Total berat</span><span>'+fmtW(inf.grams)+'</span></div>')+(!inf.bill&&(inf.rmb>0||inf.idr>0)?'<div><span class="muted">Nilai barang (info)</span><span>'+(inf.rmb>0?fmtY(inf.rmb)+' · ':'')+fmtRp(inf.val)+'</span></div>':''):'')+feeRows(o,inf).map(r=>'<div><span class="muted">'+esc(r[0])+'</span><span>'+r[1]+'</span></div>').join('')+'<div class="tot"><span>Total</span><span>'+fmtRp(inf.total)+'</span></div>'+(inf.hide?'':'<div><span class="muted">Sudah dibayar</span><span>'+fmtRp(inf.paid)+'</span></div><div class="due"><span>Sisa tagihan</span><span>'+fmtRp(Math.max(inf.due,0))+'</span></div>')+'</div></div>'+
  '<div class="box"><div class="h3">Pembayaran</div>'+(HPAY()?'<p class="muted">Tidak tersedia untuk peranmu.</p>':pays.length?pays.map(p=>'<div class="pay-li"><span>'+fmtDate(p.date)+' · '+p.type+'<div class="sub">'+p.id+' · '+esc(p.method)+'</div></span><b class="'+(p.type==='Refund'?'neg':'')+'">'+(p.type==='Refund'?'-':'')+fmtRp(p.amount)+'</b></div>').join(''):'<p class="muted">Belum ada pembayaran.</p>')+'</div></div>'+
  (o.note?'<div><div class="h3">Catatan</div><p>'+esc(o.note)+'</p></div>':'')+
  '<div><div class="h3">Riwayat perubahan</div><ul class="hist">'+o.history.slice().reverse().map(h=>'<li><time>'+fmtDT(h.t)+'</time><span>'+esc(h.text)+'</span></li>').join('')+'</ul></div></div>'+
  '<div class="mf"><div class="grp">'+(o.cancelled?'<button class="btn btn-ghost" data-act="react-order" data-id="'+o.id+'">Aktifkan kembali</button>':'<button class="btn btn-danger" data-act="cancel-order" data-id="'+o.id+'">Batalkan order</button>')+((curUser()&&curUser().role==='Super Admin')?'<button class="btn btn-ghost" data-act="delete-order" data-id="'+o.id+'">'+ic('trash',16)+' Hapus permanen</button>':'')+'</div><div class="grp"><button class="btn btn-ghost" data-act="dup-order" data-id="'+o.id+'">'+ic('copy',16)+' Duplikat</button><button class="btn btn-ghost" data-act="edit-order" data-id="'+o.id+'">'+ic('edit',16)+' Edit</button><button class="btn btn-ghost" data-act="track-link" data-id="'+o.id+'">'+ic('link',16)+' Link customer</button><button class="btn btn-ghost" data-act="invoice" data-id="'+o.id+'">'+ic('file',16)+' Invoice</button>'+(o.cancelled?'':'<button class="btn btn-primary" data-act="pay" data-order="'+o.id+'" data-back="order">'+ic('card',16)+' Catat pembayaran</button>')+'</div></div></div>';
}
function batchBox(o,inf){
  const pk=db.packages.filter(k=>k.items.some(x=>x.orderId===o.id)),un=o.items.filter(i=>i.status!=='cancelled').reduce((s,i)=>s+Math.max(0,i.qty-packedQty(o.id,i.id)),0);
  return '<div class="box"><div class="h3">Penimbangan per paket</div><p class="muted" style="margin-bottom:8px">Berat diisi saat barang dipacking, per paket. Barang yang dikirim terpisah atau datang belakangan ditimbang di paketnya sendiri.</p>'+
  (pk.length?'<div class="stack">'+pk.map(k=>{const L=k.items.filter(x=>x.orderId===o.id),g=L.reduce((s,x)=>s+(+x.g||0),0),q=L.reduce((s,x)=>s+x.qty,0),br=(inf.brows||[]).find(b=>b.pid===k.id);return '<div class="pay-li"><span><button type="button" class="linkbtn" data-act="open-pkg" data-id="'+k.id+'">'+k.id+'</button><div class="sub">'+q+' pcs</div></span><span>'+(g>0?'<b class="num">'+fmtW(g)+'</b>'+(br?' · '+fmtRp(br.w.fee+br.vfee):''):pill('Belum ditimbang','warn'))+'</span></div>';}).join('')+'</div>':'<p class="hint">Belum ada paket untuk order ini.</p>')+
  (un>0?'<p class="hint" style="margin-top:8px">'+un+' pcs belum masuk paket.</p>':'')+'</div>';
}
function weighBox(o,inf){
  if(o.wmode!=='order'||o.cancelled||o.noWeight)return '';
  if(o.wbatch)return batchBox(o,inf);
  const ed=can('orders',2),act=o.items.filter(i=>i.status!=='cancelled'),rec=act.filter(i=>i.status==='received').length,done=inf.done;
  const st=done?'<p style="margin-bottom:8px">Ditimbang <b class="num">'+fmtW(o.weighG)+'</b>'+(o.weighAt?' pada '+fmtDT(o.weighAt):'')+'. Biaya berat'+((inf.vg>0||inf.vl>0)?' dan volume':'')+' sudah masuk invoice akhir.</p>':'<p class="muted" style="margin-bottom:8px">Belum ditimbang. Isi setelah semua barang sampai di Indonesia dan sebelum packing. Biaya berat'+(inf.vlEst>0?' dan volume ('+fmtL(inf.vlEst)+' liter)':inf.vgEst>0?' dan volume ('+fmtW(inf.vgEst)+')':'')+' baru masuk invoice akhir setelah berat diisi.'+(rec<act.length?' Masih ada '+(act.length-rec)+' barang yang belum berstatus diterima.':'')+'</p>';
  return '<div class="box"><div class="h3">Penimbangan di Indonesia</div>'+st+(ed?'<div class="row2"><label class="field" for="wg-in">Berat total satu invoice (kg)<input id="wg-in" type="text" inputmode="decimal" autocomplete="off" value="'+(done?(o.weighG/1000):'')+'" placeholder="mis. 2,35"></label><div style="align-self:end"><button type="button" class="btn btn-primary" data-act="weigh-save" data-id="'+o.id+'">'+(done?'Perbarui berat':'Simpan berat')+'</button></div></div><p class="hint">Dalam kilogram, boleh desimal (2,35 = 2 kg 350 gr). Ongkir kurir dan packing diisi terpisah di menu Packing dan Pengiriman, lalu ikut masuk invoice akhir.</p>':'<p class="hint">Berat hanya bisa diisi admin yang punya akses ubah order.</p>')+'</div>';
}
function modalGone(){return '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1"><div class="mh"><h1 id="mt" class="mt">Data tidak ditemukan</h1>'+closeBtn+'</div><div class="mb"><p class="muted">Data ini sudah dihapus atau berubah.</p></div></div>';}
function invoiceText(o){
  const c=custById(o.customerId),inf=info(o),L=[];
  L.push('*INVOICE '+invNo(o)+(o.wmode==='order'?(inf.done?' (AKHIR)':' (AWAL)'):'')+'*','@bawain_pls · '+fmtDate(o.date),'','Kepada: '+(c?c.name:'-'),'Order: '+o.id,'');
  let n=0;o.items.forEach(i=>{if(i.status==='cancelled')return;n++;L.push(n+'. '+i.name+(i.variant?' ('+i.variant+')':''),isTitip(o)?'   '+i.qty+(o.wmode==='order'?' pcs':' x '+fmtW(i.grams||0)+' = '+fmtW(i.qty*(i.grams||0)))+(i.vol?'\n   Volume '+i.dl+' x '+i.dw+' x '+i.dh+' cm':'')+(i.rmb>0?'\n   Harga '+(isIdr(i)?fmtRp(i.rmb)+' per pcs':fmtY(i.rmb)+' per pcs ('+fmtRp(i.rmb*(o.rate||0))+')'):''):'   '+i.qty+' x '+priceTxt(i)+' = '+(isIdr(i)?fmtRp(i.qty*i.rmb):fmtY(i.qty*i.rmb))+(i.vol?'\n   Volume '+i.dl+' x '+i.dw+' x '+i.dh+' cm':''));});
  L.push('');if(isTitip(o)&&o.wmode!=='order')L.push('Total berat: '+fmtW(inf.grams));feeRows(o,inf).forEach(r=>L.push(r[0]+': '+r[1]));
  L.push('*Total'+(inf.wpend?' sementara':'')+': '+fmtRp(inf.total)+'*','Sudah dibayar: '+fmtRp(inf.paid),'*Sisa tagihan: '+fmtRp(Math.max(inf.due,0))+'*','',db.settings.pay,'','Terima kasih sudah belanja di bawain_pls.');
  return L.join('\n');
}
function modalCopy(m){return '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1"><div class="mh"><h1 id="mt" class="mt">Salin manual</h1>'+closeBtn+'</div><div class="mb"><label class="field" for="copybox">Teks sudah terpilih. Tekan Ctrl/Cmd+C.<textarea id="copybox" style="min-height:220px" readonly>'+esc(m.text)+'</textarea></label></div></div>';}
function modalConfirm(m){return '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1"><div class="mh"><h1 id="mt" class="mt">'+esc(m.title)+'</h1>'+closeBtn+'</div><div class="mb"><p>'+esc(m.body)+'</p></div><div class="mf"><button class="btn btn-ghost" data-act="confirm-no">Batal</button><button class="btn '+(m.danger?'btn-danger':'btn-primary')+'" data-act="confirm-ok">'+esc(m.ok)+'</button></div></div>';}
function askConfirm(o,fn,back){confirmFn=fn;ui.modal={type:'confirm',title:o.title,body:o.body,ok:o.ok,danger:o.danger,back:back||null};renderModal();}
function modalCustomer(m){
  const c=custById(m.id);if(!c)return modalGone();
  const s=custStats(c);
  return '<div class="modal wide" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1"><div class="mh"><div><div class="eyebrow">'+c.id+(c.archived?' · Diarsipkan':'')+'</div><h1 id="mt" class="mt">'+esc(c.name)+'</h1><div class="muted">'+esc(c.wa)+(c.city?' · '+esc(c.city):'')+'</div></div>'+closeBtn+'</div><div class="mb">'+
  '<div class="stat3"><div class="box"><div class="sub">Order aktif</div><div class="v num">'+s.act.length+'</div></div><div class="box"><div class="sub">Total transaksi</div><div class="v num">'+fmtRp(s.total)+'</div></div><div class="box"><div class="sub">Sisa tagihan</div><div class="v num">'+fmtRp(s.due)+'</div></div></div>'+
  '<div class="kv"><div class="h3">Kontak dan alamat</div><p>'+(c.address?esc(c.address):'<span class="muted">Alamat belum diisi.</span>')+'</p>'+(c.note?'<p class="muted">Catatan: '+esc(c.note)+'</p>':'')+'<p><a class="linkbtn" href="'+waLink(c.wa)+'" target="_blank" rel="noopener">Buka chat WhatsApp</a>'+(c.social&&c.social.handle?' · <a class="linkbtn" href="'+socialUrl(c)+'" target="_blank" rel="noopener">'+esc(socialText(c))+'</a>':'')+'</p></div>'+
  '<div class="kv"><div class="h3">Link pelacakan customer</div>'+(c.token?'<p class="muted" style="margin-bottom:8px">Satu link untuk semua pesanan '+esc(c.name.split(' ')[0])+'. Pesanan baru otomatis muncul di link yang sama.</p><label class="field" for="cl-url"><input id="cl-url" readonly value="'+esc(custTrackUrl(c))+'" aria-label="Link pelacakan"></label><div class="qa" style="margin-top:8px"><button type="button" class="btn btn-ghost sm" data-act="cust-link-copy" data-id="'+c.id+'">'+ic('copy',16)+' Salin link</button>'+(c.wa?'<a class="btn btn-primary sm" href="'+esc(waLink(c.wa,custLinkText(c)))+'" target="_blank" rel="noopener">Kirim WA</a>':'')+'<button type="button" class="btn btn-ghost sm" data-act="cust-link-open" data-id="'+c.id+'">Lihat sebagai customer</button><button type="button" class="btn btn-ghost sm" data-act="cust-link-reset" data-id="'+c.id+'">Buat ulang</button></div>':'<p class="muted" style="margin-bottom:8px">Belum ada link. Buat satu link yang berisi semua pesanan customer ini.</p><button type="button" class="btn btn-soft sm" data-act="cust-link-new" data-id="'+c.id+'">'+ic('link',16)+' Buat link</button>')+'</div>'+
  '<div><div class="h3">Riwayat order</div>'+(s.os.length?'<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Order</th><th>Tanggal</th><th class="r">Total</th><th>Pembayaran</th></tr></thead><tbody>'+s.os.slice().sort((a,b)=>a.date<b.date?1:-1).map(o=>{const i=info(o);return '<tr data-act="open-order" data-id="'+o.id+'"><td data-label="Order"><button class="linkbtn" data-act="open-order" data-id="'+o.id+'">'+o.id+'</button></td><td data-label="Tanggal">'+fmtDate(o.date)+'</td><td data-label="Total" class="r num">'+fmtRp(i.total)+'</td><td data-label="Pembayaran">'+payPill(i.st)+'</td></tr>';}).join('')+'</tbody></table></div>':'<p class="muted">Belum ada order.</p>')+'</div></div>'+
  '<div class="mf"><div class="grp">'+(s.os.length?'<button class="btn btn-ghost" data-act="archive-customer" data-id="'+c.id+'">'+(c.archived?'Pulihkan dari arsip':'Arsipkan')+'</button>'+((curUser()&&curUser().role==='Super Admin')?'<button class="btn btn-ghost" data-act="delete-customer" data-id="'+c.id+'">'+ic('trash',16)+' Hapus permanen</button>':''):'<button class="btn btn-danger" data-act="delete-customer" data-id="'+c.id+'">'+ic('trash',16)+' Hapus</button>')+'</div><div class="grp"><button class="btn btn-ghost" data-act="edit-customer" data-id="'+c.id+'">'+ic('edit',16)+' Edit</button><button class="btn btn-primary" data-act="order-for" data-id="'+c.id+'">'+ic('plus',16)+' Buat order</button></div></div></div>';
}
function modalCustForm(m){
  const c=m.id?custById(m.id):{name:'',wa:'',city:'',address:'',note:''};
  return '<form id="custForm" class="modal" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1" novalidate autocomplete="off"><div class="mh"><div><div class="eyebrow">'+(m.id?m.id:'Customer baru')+'</div><h1 id="mt" class="mt">'+(m.id?'Edit customer':'Tambah customer')+'</h1></div>'+closeBtn+'</div><div class="mb"><div id="custErr" class="err" role="alert" hidden></div><div class="row2"><label class="field" for="cf-name">Nama lengkap<input id="cf-name" value="'+esc(c.name)+'"></label><label class="field" for="cf-wa">Nomor WhatsApp<input id="cf-wa" type="tel" inputmode="tel" value="'+esc(c.wa)+'" placeholder="08xx-xxxx-xxxx"></label></div><label class="field" for="cf-city">Kota<input id="cf-city" value="'+esc(c.city)+'"></label><div class="row2"><label class="field" for="cf-soc">Akun sosial media (opsional)<select id="cf-soc"><option value="">Tidak ada</option>'+SOCIALS.map(x=>'<option value="'+x[0]+'" '+(c.social&&c.social.type===x[0]?'selected':'')+'>'+x[1]+'</option>').join('')+'</select></label><label class="field" for="cf-handle">Nama akun<input id="cf-handle" value="'+esc(c.social?c.social.handle:'')+'" placeholder="@username"></label></div><label class="field" for="cf-addr">Alamat lengkap<textarea id="cf-addr">'+esc(c.address)+'</textarea></label><label class="field" for="cf-note">Catatan khusus<input id="cf-note" value="'+esc(c.note)+'"></label></div><div class="mf"><button type="button" class="btn btn-ghost" data-act="close-modal">Batal</button><button class="btn btn-primary" type="submit">Simpan</button></div></form>';
}
function saveCustomer(){
  const m=ui.modal,name=$('#cf-name').value.trim(),wa=$('#cf-wa').value.trim(),errs=[];
  if(!name)errs.push('Nama wajib diisi.');
  if(digits(wa).length<8)errs.push('Nomor WhatsApp minimal 8 digit.');
  else{const ex=db.customers.find(x=>digits(x.wa)===digits(wa)&&x.id!==m.id);if(ex)errs.push('Nomor ini sudah terdaftar atas nama '+ex.name+'.');}
  const sty=$('#cf-soc').value,sh=$('#cf-handle').value.trim().replace(/^@/,'');
  if(sty&&!sh)errs.push('Isi nama akun '+(sty==='threads'?'Threads':'Instagram')+', atau pilih Tidak ada.');
  else if(!sty&&sh)errs.push('Pilih Instagram atau Threads untuk nama akun tersebut.');
  else if(sh&&!/^[A-Za-z0-9._]{1,30}$/.test(sh))errs.push('Nama akun hanya boleh huruf, angka, titik, dan garis bawah (maks. 30 karakter).');
  if(errs.length){showErr(errs,'#custErr');return;}
  const v={name,wa,city:$('#cf-city').value.trim(),address:$('#cf-addr').value.trim(),note:$('#cf-note').value.trim(),social:sty&&sh?{type:sty,handle:sh}:null};
  if(m.id){Object.assign(custById(m.id),v);logEvt('Data customer diperbarui: '+name);toast('Customer diperbarui');ui.modal={type:'customer',id:m.id};}
  else{const c=Object.assign({id:newCustId(),created:todayISO(),archived:false},v);db.customers.push(c);logEvt('Customer baru: '+name);toast('Customer ditambahkan');ui.modal=m.next==='order'?null:{type:'customer',id:c.id};}
  saveDB();refresh();
}
function modalPayment(m){
  const list=db.orders.filter(o=>!o.cancelled||o.id===m.orderId).sort((a,b)=>info(b).due-info(a).due);
  if(!list.length)return '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1"><div class="mh"><h1 id="mt" class="mt">Catat pembayaran</h1>'+closeBtn+'</div><div class="mb">'+empty('Belum ada order','Buat order dulu sebelum mencatat pembayaran.','Buat order','new-order')+'</div></div>';
  const sel=m.orderId||list[0].id,o=orderById(sel),paid=paidOf(sel);
  return '<form id="payForm" class="modal" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1" novalidate autocomplete="off"><div class="mh"><div><div class="eyebrow">Pembayaran</div><h1 id="mt" class="mt">Catat pembayaran</h1></div>'+closeBtn+'</div><div class="mb"><div id="payErr" class="err" role="alert" hidden></div>'+
  '<label class="field" for="pf-order">Order<select id="pf-order">'+list.map(x=>'<option value="'+x.id+'" '+(x.id===sel?'selected':'')+'>'+x.id+' · '+esc(custName(x.customerId))+' · sisa '+fmtRp(Math.max(info(x).due,0))+'</option>').join('')+'</select></label><div class="box" id="payInfo">'+payInfoHtml(o)+'</div>'+
  '<div class="row2"><label class="field" for="pf-type">Tipe<select id="pf-type">'+PTYPES.map(t=>'<option '+(t===(paid>0?'Cicilan':'DP')?'selected':'')+'>'+t+'</option>').join('')+'</select></label><label class="field" for="pf-date">Tanggal<input id="pf-date" type="date" value="'+todayISO()+'"></label></div>'+
  '<div class="row2"><label class="field" for="pf-amount">Jumlah (Rp)<input id="pf-amount" type="number" min="0" step="1" inputmode="numeric" placeholder="0"></label><label class="field" for="pf-method">Metode<select id="pf-method">'+METHODS.map(x=>'<option>'+x+'</option>').join('')+'</select></label></div><div><button type="button" class="btn btn-soft sm" data-act="fill-due">Isi sisa tagihan</button></div>'+
  '<label class="field" for="pf-note">Catatan<input id="pf-note" placeholder="mis. bukti transfer dikirim via WhatsApp"></label></div><div class="mf"><button type="button" class="btn btn-ghost" data-act="'+(m.back==='order'?'back-order':'close-modal')+'" data-id="'+(m.orderId||'')+'">Batal</button><button class="btn btn-primary" type="submit">Simpan pembayaran</button></div></form>';
}
function payInfoHtml(o){if(!o)return '';const i=info(o);return '<div class="sumrows num" style="margin:0"><div><span class="muted">Total order</span><span>'+fmtRp(i.total)+'</span></div><div><span class="muted">Sudah dibayar</span><span>'+fmtRp(i.paid)+'</span></div><div class="due"><span>Sisa tagihan</span><span>'+fmtRp(Math.max(i.due,0))+'</span></div></div>';}
function savePayment(){
  const m=ui.modal,oid=$('#pf-order').value,type=$('#pf-type').value,amt=Math.round(num($('#pf-amount').value)),date=$('#pf-date').value,method=$('#pf-method').value,note=$('#pf-note').value.trim(),o=orderById(oid),errs=[];
  if(!o)errs.push('Pilih order.');
  if(!(amt>0))errs.push('Jumlah pembayaran harus lebih dari 0.');
  if(!date)errs.push('Tanggal wajib diisi.');
  if(o&&amt>0){
    const inf=info(o);
    if(type==='Refund'){if(amt>inf.paid)errs.push('Refund melebihi total pembayaran yang tercatat ('+fmtRp(inf.paid)+').');}
    else if(o.cancelled)errs.push('Order ini dibatalkan. Gunakan tipe Refund untuk mengembalikan dana.');
    else{
      if(amt>inf.due)errs.push('Jumlah melebihi sisa tagihan ('+fmtRp(Math.max(inf.due,0))+').');
      else if(type==='Pelunasan'&&amt<inf.due)errs.push('Pelunasan harus sama dengan sisa tagihan ('+fmtRp(inf.due)+'). Pilih Cicilan jika belum lunas.');
    }
  }
  if(errs.length){showErr(errs,'#payErr');return;}
  const k=[oid,amt,date,method,type].join('|');
  if(db.payments.some(p=>p.orderId===oid&&p.amount===amt&&p.date===date&&p.method===method&&p.type===type)&&dupKey!==k){dupKey=k;showErr(['Pembayaran dengan jumlah, metode, dan tanggal yang sama sudah tercatat untuk order ini. Tekan Simpan lagi jika ini memang pembayaran terpisah.'],'#payErr');return;}
  addPayment(o,amt,type,date,method,note);saveDB();dupKey='';
  toast(type==='Refund'?'Refund dicatat':'Pembayaran dicatat');
  ui.modal=m.back==='order'?{type:'order',id:oid}:null;refresh();
}
function modalSettings(){
  const s=db.settings;
  return '<form id="setForm" class="modal" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1" novalidate autocomplete="off"><div class="mh"><div><div class="eyebrow">@bawain_pls</div><h1 id="mt" class="mt">Pengaturan bisnis</h1></div>'+closeBtn+'</div><div class="mb"><div id="setErr" class="err" role="alert" hidden></div><p class="muted">Kurs, fee, tarif berat, dan tarif volume di sini otomatis dipakai untuk setiap order baru, jadi tidak perlu diisi lagi saat membuat order. Boleh diubah kapan saja. Order yang sudah dibuat tetap memakai nilai saat dibuat, dan bisa diubah per order lewat Edit order. Sisa gram dihitung per 100 gr sampai 700 gr, sisa di atas 700 gr dihitung 1 kg. Volume = panjang × lebar × tinggi (cm) ÷ 1.000 menjadi liter, dikali tarif per liter.</p><div class="row2"><label class="field" for="sf-rate">Kurs default (Rp per ¥)<input id="sf-rate" type="text" inputmode="decimal" autocomplete="off" value="'+esc(s.rate)+'"></label><label class="field" for="sf-fee">Fee jastip default (%)<input id="sf-fee" type="text" inputmode="decimal" autocomplete="off" value="'+esc(s.feePct)+'"></label></div><div class="row2"><label class="field" for="sf-rkg">Tarif berat per 1 kg (Rp)<input id="sf-rkg" type="number" min="0" step="any" inputmode="numeric" value="'+esc(s.rateKg)+'"></label><label class="field" for="sf-r100">Tarif berat per 100 gr (Rp)<input id="sf-r100" type="number" min="0" step="any" inputmode="numeric" value="'+esc(s.rate100)+'"></label></div><div class="row2"><label class="field" for="sf-vl">Tarif volume per liter (Rp)<input id="sf-vl" type="number" min="0" step="any" inputmode="numeric" value="'+esc(s.volRateL)+'"></label></div><label class="field" for="sf-waorder">Nomor WhatsApp untuk pesanan katalog<input id="sf-waorder" inputmode="tel" value="'+esc(s.waOrder||'')+'" placeholder="08xxxxxxxxxx"></label><label class="field" for="sf-pack">Pilihan biaya packing opsional (satu per baris: nama | harga)<textarea id="sf-pack">'+esc((s.packOpts||[]).map(x=>x.name+' | '+x.price).join('\n'))+'</textarea></label><label class="field" for="sf-pay">Instruksi pembayaran (muncul di invoice)<textarea id="sf-pay">'+esc(s.pay)+'</textarea></label>'+
  '<div class="box"><div class="h3">Data</div><p class="muted" style="margin-bottom:10px">Data tersimpan di server dan bisa dibuka dari perangkat mana pun setelah login.</p><div class="h3" style="margin-top:14px">Cadangan</div><p class="muted" style="margin-bottom:10px">Ekspor semua data ke satu file JSON sebagai arsip pribadi. File berisi data customer, simpan dengan aman.</p><div class="qa"><button type="button" class="btn btn-ghost sm" data-act="export-data">Ekspor data</button></div></div></div><div class="mf"><button type="button" class="btn btn-ghost" data-act="close-modal">Batal</button><button class="btn btn-primary" type="submit">Simpan</button></div></form>';
}
function saveSettings(){
  const rate=num($('#sf-rate').value),fee=num($('#sf-fee').value),rkg=num($('#sf-rkg').value),r100=num($('#sf-r100').value),errs=[];
  if(!(rate>0))errs.push('Kurs harus lebih dari 0.');
  if(fee<0)errs.push('Fee tidak boleh negatif.');
  if(rkg<0||r100<0)errs.push('Tarif titip tidak boleh negatif.');
  const vdiv=db.settings.volDiv||6000,vkg=db.settings.volRateKg||0,v100=db.settings.volRate100||0,vl=num($('#sf-vl').value),po=[];if(vl<0)errs.push('Tarif volume tidak boleh negatif.');
  if(!(vdiv>0))errs.push('Pembagi volume harus lebih dari 0.');
  if(vkg<0||v100<0)errs.push('Tarif volume tidak boleh negatif.');
  $('#sf-pack').value.split('\n').forEach((ln,ix)=>{ln=ln.trim();if(!ln)return;const p=ln.split('|'),pr=Math.round(num(p[1]));if(p.length!==2||!p[0].trim()||!(pr>=0)||String(p[1]).trim()==='')errs.push('Baris '+(ix+1)+' biaya packing: tulis dengan format nama | harga.');else po.push({name:p[0].trim(),price:pr});});
  if(errs.length){showErr(errs,'#setErr');return;}
  db.settings={rate,feePct:fee,rateKg:rkg,rate100:r100,volDiv:vdiv,volRateKg:vkg,volRate100:v100,volRateL:vl,packOpts:po,pay:$('#sf-pay').value.trim(),waOrder:digits($('#sf-waorder').value)};saveDB();ui.modal=null;toast('Pengaturan disimpan');refresh();
}
const MODALS={katprod:modalCatProd,catcart:modalCatCart,catimport:modalCatImport,catsend:modalCatSend,catsent:modalCatSent,catreq:modalCatReq,catitem:modalCatItem,catfold:modalCatFolders,order:modalOrder,invoice:modalInvoice,copy:modalCopy,confirm:modalConfirm,customer:modalCustomer,custform:modalCustForm,pay:modalPayment,settings:modalSettings,pkg:modalPkg,ship:modalShip,ledger:modalLedger,user:modalUser,profile:modalProfile,invimg:modalInvImg,tracklink:modalTrackLink,photo:modalPhoto};

function renderModal(){
  const root=$('#modalRoot'),m=ui.modal,had=!!root.firstElementChild;
  if(!m){root.innerHTML='';document.body.classList.remove('modal-open');if(had&&lastFocus&&lastFocus.focus){try{lastFocus.focus({preventScroll:true});}catch(e){}}lastKey='';return;}
  const key=m.type+':'+(m.id||m.orderId||''),prev=had?root.firstElementChild.scrollTop:0;
  if(!had)lastFocus=document.activeElement;
  root.innerHTML='<div class="scrim" data-act="scrim">'+MODALS[m.type](m)+'</div>';
  document.body.classList.add('modal-open');
  const sc=root.firstElementChild;
  if(key===lastKey)sc.scrollTop=prev;else{const md=$('.modal',sc);if(md)md.focus({preventScroll:true});}
  lastKey=key;
}
function closeModal(){ui.modal=null;renderModal();}

/* ---------- actions ---------- */
function setItemStatus(oid,iid,status){
  const o=orderById(oid),it=o&&o.items.find(i=>i.id===iid);
  if(!it||it.status===status)return;
  if(status==='partial'){toast('Atur jumlah sebagian di menu Penerimaan barang.');refresh();return;}
  if(packedQty(oid,iid)>0&&status!=='received'){toast('Barang sudah masuk paket. Hapus paketnya dulu.');refresh();return;}
  const before=totals(o).total,old=it.status;it.status=status;
  if(status==='received')it.recv=it.qty;else it.recv=0;
  if(status==='purchased'&&!it.boughtOn)it.boughtOn=todayISO();
  const msg=it.name+': '+stOf(o,old)[0]+' menjadi '+stOf(o,status)[0];
  hist(o,msg);logEvt(o.id+' · '+msg,o.id);
  const after=totals(o).total;
  if(before!==after){hist(o,'Total order dihitung ulang ('+fmtRp(before)+' menjadi '+fmtRp(after)+')');toast('Status diperbarui. Total order dihitung ulang.');}else toast('Status diperbarui');
  saveDB();refresh();
}
function refresh(){if(ui.page!=='new-order')renderView();renderModal();renderBell();}
function navBadge(){const a=document.querySelector('.nav a[data-page="catalog"]');if(!a)return;let b=a.querySelector('.badge-n');const n=(db.catReq||[]).filter(r=>r.status==='baru').length;if(!n){if(b)b.remove();return;}if(!b){b=document.createElement('span');b.className='badge-n';a.appendChild(b);}b.textContent=n;}
function renderView(){
  document.querySelectorAll('.nav a[data-page]').forEach(a=>a.classList.toggle('active',a.dataset.page===ui.page));
  const pm=PAGEMOD[ui.page],ro=pm&&pm!=='users'&&can(pm,1)&&!can(pm,2)?'<div class="ro-banner" role="status">Peranmu hanya bisa melihat halaman ini.</div>':'';
  $('#view').innerHTML=ro+PAGE[ui.page]();
  navBadge();
  if(ui.page==='new-order')matchCust();
}
function refreshList(){const el=$('#list');if(el)el.innerHTML=LIST[ui.page]();}
/* ---------- fulfillment: penerimaan, packing, pengiriman ---------- */
const CONDS=['Baik','Rusak','Kurang'];
const PKST={waiting:['Menunggu packing','warn'],progress:['Sedang dipacking','rose'],packed:['Sudah dipacking','sand'],ready:['Siap kirim','ok']};
const SHST={waiting:['Menunggu pengiriman','warn'],recv_cn:['Diterima di China','sand'],carried:['Dibawa dari China','rose'],shipped_cn:['Dikirim dari China','rose'],transit:['Dalam perjalanan','rose'],arrived_id:['Tiba di Indonesia','sand'],packed_id:['Dipacking di Indonesia','sand'],customs:['Proses bea cukai','sand'],ready_local:['Siap kirim lokal','sand'],to_customer:['Dikirim ke alamat customer','sand'],out_delivery:['Dalam pengantaran','sand'],delivered:['Terkirim','ok'],done:['Selesai','ok'],issue:['Ada masalah pengiriman','bad']};
const FLOW_HC=['waiting','recv_cn','carried','arrived_id','packed_id','to_customer','delivered','done','issue'];
const FLOW_STD=['waiting','shipped_cn','transit','arrived_id','customs','ready_local','out_delivery','delivered','done','issue'];
const COURIERS=['Grab Express','GoSend','Shopee Express'];
const DELIV=[['courier','Kurir dari daftar'],['other','Kurir lain (isi sendiri)'],['pickup','Ambil sendiri (self pickup)']];
const delivOf=s=>(s&&s.deliv)||'courier';
function shLabel(st,s){
  if(delivOf(s)==='pickup'){
    if(st==='to_customer'||st==='out_delivery'||st==='ready_local')return 'Siap diambil customer';
    if(st==='delivered')return 'Sudah diambil customer';
  }
  return SHST[st][0];
}
const flowOf=m=>m==='Handcarry'?FLOW_HC:FLOW_STD;
const needsReady=(m,st)=>m==='Handcarry'?['to_customer','delivered','done'].indexOf(st)>=0:st!=='waiting';
const needsShipDate=(m,st)=>m==='Handcarry'?['carried','arrived_id','packed_id','to_customer','delivered','done'].indexOf(st)>=0:(st!=='waiting'&&st!=='issue');
const optHtml=(list,cur,sh)=>list.map(x=>'<option value="'+x+'" '+(cur===x?'selected':'')+'>'+shLabel(x,sh)+'</option>').join('');
const defPack=()=>[{name:'Bubble wrap tambahan',price:5000},{name:'Kardus tambahan',price:10000},{name:'Packing kayu',price:50000}];
const SHORDER=Object.keys(SHST);
const SHIP_METHODS=['Handcarry','Kargo udara','Kargo laut','Lainnya'];
const RGL={wait:['Menunggu tiba','warn'],part:['Sebagian','sand'],full:['Lengkap','ok'],issue:['Ada masalah','bad']};
const pkgById=id=>db.packages.find(k=>k.id===id);
const shipId=k=>'SHP-'+k.id.slice(4);
const newPkgId=()=>{db.seq.k++;return 'PKG-'+pad(db.seq.k,4);};
function norm(d){
  d.catReq=d.catReq||[];
  if(!d.catalog)d.catalog={folders:[],items:[]};
  if(!d.users){d.users=defUsers();d.perms=defPerms();d.me='U-001';}d.seq.u=d.seq.u||d.users.length;d.reviews=d.reviews||[];d.packages=d.packages||[];d.ledger=d.ledger||[];d.seq.k=d.seq.k||0;d.seq.l=d.seq.l||0;d.packages.forEach(k=>{k.fees=k.fees||[];k.ship.courier=k.ship.courier||'';k.ship.checkoutUrl=k.ship.checkoutUrl||'';});
  d.orders.forEach(o=>o.items.forEach(i=>{if(i.recv===undefined)i.recv=i.status==='received'?i.qty:0;}));
  return d;
}
function packedQty(oid,iid){let s=0;db.packages.forEach(k=>k.items.forEach(x=>{if(x.orderId===oid&&x.itemId===iid)s+=x.qty;}));return s;}
function availItems(){
  const L=[];
  db.orders.forEach(o=>{if(o.cancelled)return;o.items.forEach(i=>{if(i.status==='cancelled')return;const a=(i.recv||0)-packedQty(o.id,i.id);if(a>0)L.push({o,i,avail:a});});});
  return L;
}
function pkgHist(k,text){k.history.push({t:new Date().toISOString(),text});}
function pkgItems(k){return k.items.map(x=>{const o=orderById(x.orderId);return{x,o,i:o&&o.items.find(z=>z.id===x.itemId)};}).filter(r=>r.o&&r.i);}
function pkgSuggest(k){
  const by={};pkgItems(k).forEach(r=>{const b=by[r.o.id]=by[r.o.id]||{o:r.o,q:0,g:0,wg:0};b.q+=r.x.qty;b.g+=r.x.qty*(r.i.grams||0);b.wg+=+r.x.g||0;});
  return Object.keys(by).reduce((s,id)=>{const b=by[id],o=b.o;if(o.noWeight)return s;if(o.wbatch&&o.wmode==='order')return s+b.wg;if(o.wmode==='order'){const tot=o.items.filter(i=>i.status!=='cancelled').reduce((a,i)=>a+i.qty,0);return s+((+o.weighG||0)>0&&tot>0?o.weighG*b.q/tot:0);}return s+b.g;},0);
}
function waitWeigh(){return db.orders.filter(o=>!o.cancelled&&o.wmode==='order'&&!o.wbatch&&!o.noWeight&&!((+o.weighG||0)>0)&&o.items.some(i=>i.status!=='cancelled'&&((i.recv||0)>0||i.status==='received')));}
function pkgChk(k,s,w){
  const e=[];
  if(!(w>=0))e.push('Berat tidak boleh negatif.');
  if(s==='ready'&&!(w>0))e.push('Isi berat paket sebelum Siap kirim.');
  if(needsReady(k.ship.method,k.ship.status)&&s!=='ready')e.push('Paket sudah dalam pengiriman. Status packing harus tetap Siap kirim.');
  return e;
}
function setPkgStatus(k,s){
  const e=pkgChk(k,s,k.grams||0);
  if(e.length){toast(e[0]);refresh();return;}
  if(k.status===s)return;
  k.status=s;pkgHist(k,'Status packing: '+PKST[s][0]);logEvt(k.id+' · '+PKST[s][0]);
  saveDB();toast('Status paket diperbarui');refresh();
}
function setPkgW(k,oid,g){
  const L=k.items.filter(x=>x.orderId===oid);if(!L.length)return;
  const q=L.reduce((s,x)=>s+x.qty,0);let used=0;
  L.forEach(x=>{x.g=g>0?Math.floor(g*x.qty/q):0;used+=x.g;});
  if(g>0)L[0].g+=g-used;
}
const pkgW=(k,oid)=>k.items.filter(x=>x.orderId===oid).reduce((s,x)=>s+(+x.g||0),0);
function createPkg(sel,wts){
  const k={id:newPkgId(),customerId:sel[0].o.customerId,items:sel.map(s=>({orderId:s.o.id,itemId:s.it.id,qty:s.q})),grams:0,note:'',fees:[],status:'waiting',created:new Date().toISOString(),history:[],ship:{status:'waiting',method:'Handcarry',courier:'',checkoutUrl:'',tracking:'',cost:0,shipDate:'',arriveDate:'',notes:'',history:[]}};
  wts=wts||{};const wo=Object.keys(wts).map(id=>orderById(id)).filter(Boolean);
  wo.forEach(o=>setPkgW(k,o.id,wts[o.id]));
  const sug=Math.round(pkgSuggest(k));if(sug>0)k.grams=sug;
  pkgHist(k,'Paket dibuat dengan '+sel.reduce((s,x)=>s+x.q,0)+' pcs');
  wo.forEach(o=>pkgHist(k,'Ditimbang '+o.id+': '+fmtW(wts[o.id])));
  sel.forEach(s=>hist(s.o,'Masuk paket '+k.id+': '+s.it.name+' × '+s.q));
  const bf=wo.map(o=>totals(o).total);
  db.packages.push(k);
  wo.forEach((o,i)=>hist(o,'Ditimbang di '+k.id+': '+fmtW(wts[o.id])+' (total '+fmtRp(bf[i])+' menjadi '+fmtRp(totals(o).total)+')'));logEvt('Paket baru '+k.id+' untuk '+custName(k.customerId));
  saveDB();toast('Paket '+k.id+' dibuat');refresh();
}
function saveReceive(o,it,r,cond){
  const oldR=it.recv||0,oldC=it.cond||'Baik';
  if(r===oldR&&cond===oldC){toast('Tidak ada perubahan');return;}
  it.recv=r;it.cond=cond;
  const old=it.status;
  if(r>=it.qty)it.status='received';else if(r>0)it.status='partial';else if(old==='received'||old==='partial')it.status=isTitip(o)?'pending':'shipped';
  const msg=it.name+': diterima '+r+' dari '+it.qty+' pcs'+(cond!=='Baik'?' ('+cond+')':'');
  hist(o,msg);logEvt(o.id+' · '+msg,o.id);saveDB();toast('Penerimaan disimpan');refresh();
}

/* penerimaan */
function recvItems(){
  const L=[];
  db.orders.forEach(o=>{if(o.cancelled)return;o.items.forEach(i=>{if(i.status==='cancelled')return;if(!isTitip(o)&&i.status==='pending')return;L.push({o,i});});});
  return L;
}
function recvGroup(x){
  const r=x.i.recv||0;
  if(r>0&&x.i.cond&&x.i.cond!=='Baik')return 'issue';
  if(r>=x.i.qty)return 'full';
  if(r>0)return 'part';
  return 'wait';
}
function receivingList(){
  const q=ui.rQ.trim().toLowerCase(),all=recvItems();
  if(!all.length)return empty('Belum ada barang untuk diterima','Barang muncul di sini setelah ditandai sudah dibeli, atau untuk order titip paket.','Buka daftar pembelian','nav','data-page="purchasing"');
  const L=all.filter(x=>(ui.rF==='all'||recvGroup(x)===ui.rF)&&(!q||(x.i.name+' '+x.i.variant+' '+x.o.id+' '+custName(x.o.customerId)).toLowerCase().indexOf(q)>=0)).sort((a,b)=>a.o.date<b.o.date?1:a.o.date>b.o.date?-1:0);
  if(!L.length)return empty('Tidak ada barang yang cocok','Ubah filter atau kata kunci.','','');
  const pg=paged(L,'r');
  return '<div class="card pad"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Barang</th><th>Customer</th><th class="r">Dipesan</th><th>Diterima</th><th>Kondisi</th><th>Status</th><th></th></tr></thead><tbody>'+pg.rows.map(x=>{
    const i=x.i,g=recvGroup(x);
    return '<tr><td data-label="Barang"><strong>'+esc(i.name)+'</strong>'+(isTitip(x.o)?' '+pill('Titip','sand'):'')+'<div class="sub">'+esc(i.variant)+'</div></td><td data-label="Customer"><div>'+esc(custName(x.o.customerId))+'</div><button class="linkbtn" data-act="open-order" data-id="'+x.o.id+'">'+x.o.id+'</button></td><td data-label="Dipesan" class="r num">'+i.qty+'</td><td data-label="Diterima"><input id="rq-'+i.id+'" type="number" min="0" max="'+i.qty+'" step="1" inputmode="numeric" value="'+(i.recv||0)+'" aria-label="Qty diterima '+esc(i.name)+'"></td><td data-label="Kondisi"><select id="rc-'+i.id+'" aria-label="Kondisi '+esc(i.name)+'">'+CONDS.map(c=>'<option '+((i.cond||'Baik')===c?'selected':'')+'>'+c+'</option>').join('')+'</select></td><td data-label="Status">'+pill(RGL[g][0],RGL[g][1])+'</td><td class="w-act"><button class="btn btn-soft sm" data-act="recv-save" data-o="'+x.o.id+'" data-i="'+i.id+'">Simpan</button></td></tr>';
  }).join('')+'</tbody></table></div>'+pager('r',pg)+'</div>';
}
function pageReceiving(){
  const all=recvItems(),cnt=k=>k==='all'?all.length:all.filter(x=>recvGroup(x)===k).length;
  const chips=[['all','Semua'],['wait','Menunggu tiba'],['part','Sebagian'],['full','Lengkap'],['issue','Ada masalah']];
  return pageHead('Fulfillment','Penerimaan barang','')+
  '<div class="chips" role="group" aria-label="Filter penerimaan">'+chips.map(c=>'<button class="chip" data-act="rcv-filter" data-v="'+c[0]+'" aria-pressed="'+(ui.rF===c[0])+'">'+c[1]+'<b>'+cnt(c[0])+'</b></button>').join('')+'</div>'+
  '<div class="filters"><label class="field grow" for="f-rq">Cari<input id="f-rq" type="search" data-bind="rQ" value="'+esc(ui.rQ)+'" placeholder="Produk, order, atau customer"></label></div><p class="hint" style="margin-bottom:12px">Isi jumlah yang sudah sampai. Jika baru sebagian, barang tercatat Diterima sebagian dan sisanya tetap menunggu.</p><div id="list">'+receivingList()+'</div>';
}

/* packing */
function packagesList(){
  const L=db.packages.slice().sort((a,b)=>a.id<b.id?1:-1);
  if(!L.length)return '<div class="card pad">'+empty('Belum ada paket','Pilih barang di atas lalu buat paket.','','')+'</div>';
  const pg=paged(L,'k');
  return '<div class="card pad"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Paket</th><th>Customer</th><th>Isi</th><th>Berat (gr)</th><th>Status packing</th><th>Pengiriman</th></tr></thead><tbody>'+pg.rows.map(k=>{
    const its=pkgItems(k),pcs=k.items.reduce((s,x)=>s+x.qty,0),first=its[0];
    return '<tr><td data-label="Paket"><button class="linkbtn" data-act="open-pkg" data-id="'+k.id+'">'+k.id+'</button><div class="sub">'+fmtDate(k.created.slice(0,10))+'</div></td><td data-label="Customer">'+esc(custName(k.customerId))+'</td><td data-label="Isi"><div>'+pcs+' pcs</div><div class="sub">'+esc(first?first.i.name:'')+(its.length>1?' +'+(its.length-1):'')+'</div>'+((k.fees||[]).length?'<div class="sub">+ packing '+fmtRp(k.fees.reduce((s,f)=>s+f.amount,0))+'</div>':'')+'</td><td data-label="Berat (gr)"><input id="pw-'+k.id+'" type="number" min="0" step="1" inputmode="numeric" data-pkw="'+k.id+'" value="'+(k.grams||'')+'" placeholder="0" aria-label="Berat paket '+k.id+'"></td><td data-label="Status packing"><select id="ps-'+k.id+'" data-pks="'+k.id+'" aria-label="Status packing '+k.id+'">'+Object.keys(PKST).map(s=>'<option value="'+s+'" '+(k.status===s?'selected':'')+'>'+PKST[s][0]+'</option>').join('')+'</select></td><td data-label="Pengiriman">'+pill(shLabel(k.ship.status,k.ship),SHST[k.ship.status][1])+'</td></tr>';
  }).join('')+'</tbody></table></div>'+pager('k',pg)+'</div>';
}
function pkReady(){const m={};availItems().forEach(x=>{const id=x.o.customerId,g=m[id]=m[id]||{id,rows:[],pcs:0};g.rows.push(x);g.pcs+=x.avail;});return Object.values(m).sort((a,b)=>custName(a.id).localeCompare(custName(b.id),'id'));}
const pkWPill=o=>isBatchOrd(o)?pill('Ditimbang per paket','sand'):o.noWeight?pill('Tanpa ongkos berat','sand'):(o.wmode==='order'?(((+o.weighG||0)>0)?pill('Sudah ditimbang','ok'):pill('Timbang di order dulu','warn')):'');
function pkWeights(){
  const m={};document.querySelectorAll('#readybox input[data-pk]:checked').forEach(c=>{const o=orderById(c.dataset.pk.split('|')[0]);if(o&&isBatchOrd(o))m[o.id]=o;});
  const L=Object.values(m);if(!L.length)return '';
  return '<div class="box"><div class="h3">Berat barang yang dicentang (opsional)</div><p class="hint" style="margin-bottom:10px">Timbang hanya barang yang dicentang di atas. Boleh dikosongkan dulu dan diisi nanti di detail paket.</p><div class="row2">'+L.map(o=>'<label class="field" for="pw-'+o.id+'">'+o.id+' · berat (kg)<input id="pw-'+o.id+'" data-pkwo="'+o.id+'" type="text" inputmode="decimal" autocomplete="off" placeholder="mis. 1,25" value="'+esc((ui.pkW||{})[o.id]||'')+'"></label>').join('')+'</div></div>';
}
function custPanel(g){
  return '<div class="pk-head"><button type="button" class="btn btn-ghost sm" data-act="pk-back">← Semua customer</button><div><b>'+esc(custName(g.id))+'</b><div class="sub">'+g.rows.length+' barang · '+g.pcs+' pcs siap dipacking</div></div><span class="qa"><button type="button" class="btn btn-ghost sm" data-act="pk-all">Pilih semua</button><button type="button" class="btn btn-primary sm" data-act="make-pkg">'+ic('box',16)+' Buat paket dari yang dipilih</button></span></div>'+
  '<p class="hint" style="margin:10px 0">Centang barang yang dikirim bersama dalam satu paket. Barang lain dari customer ini bisa dibuat paket terpisah.</p><div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>Barang</th><th>Order</th><th class="r">Tersedia</th><th>Qty ke paket</th></tr></thead><tbody>'+g.rows.map(x=>'<tr><td data-label="Pilih"><input type="checkbox" id="pk-'+x.i.id+'" data-pk="'+x.o.id+'|'+x.i.id+'" aria-label="Pilih '+esc(x.i.name)+'"></td><td data-label="Barang"><strong>'+esc(x.i.name)+'</strong>'+(isTitip(x.o)?' '+pill('Titip','sand'):'')+'<div class="sub">'+esc(x.i.variant)+'</div></td><td data-label="Order"><button type="button" class="linkbtn" data-act="open-order" data-id="'+x.o.id+'">'+x.o.id+'</button><div>'+pkWPill(x.o)+'</div></td><td data-label="Tersedia" class="r num">'+x.avail+'</td><td data-label="Qty ke paket"><input id="pq-'+x.i.id+'" type="number" min="1" max="'+x.avail+'" step="1" inputmode="numeric" value="'+x.avail+'" aria-label="Qty ke paket '+esc(x.i.name)+'"></td></tr>').join('')+'</tbody></table></div><div id="pkw" style="margin-top:12px">'+pkWeights()+'</div>';
}
function readyPanel(){
  const G=pkReady();
  if(!G.length)return empty('Belum ada barang siap dipacking','Barang muncul di sini setelah dicatat diterima di menu Penerimaan.','','');
  const sel=ui.pkCust?G.find(g=>g.id===ui.pkCust):null;
  if(sel)return custPanel(sel);
  ui.pkCust='';
  const q=ui.pkQ.trim().toLowerCase(),L=G.filter(g=>!q||(custName(g.id)+' '+((custById(g.id)||{}).wa||'')).toLowerCase().indexOf(q)>=0);
  return L.length?'<div class="pk-grid">'+L.map(g=>'<button type="button" class="pk-cust" data-act="pk-cust" data-id="'+esc(g.id)+'"><span class="pk-av">'+esc(custName(g.id).trim().charAt(0).toUpperCase())+'</span><span class="pk-tx"><b>'+esc(custName(g.id))+'</b><span class="sub">'+g.rows.length+' barang · '+g.pcs+' pcs siap</span></span><span class="pk-go">Pilih</span></button>').join('')+'</div>':'<p class="muted">Tidak ada customer yang cocok.</p>';
}
function unweighedPkgs(){return db.packages.filter(k=>[...new Set(k.items.map(x=>x.orderId))].some(id=>{const o=orderById(id);return o&&!o.cancelled&&isBatchOrd(o)&&pkgW(k,id)===0;}));}
function pagePacking(){
  const ww=waitWeigh(),uw=unweighedPkgs(),G=pkReady(),n=G.reduce((s,g)=>s+g.rows.length,0);
  return pageHead('Fulfillment','Packing','')+
  (uw.length?'<section class="card pad" style="margin-bottom:16px"><div class="sec-head"><h2 class="h2">Paket belum ditimbang <span class="cnt">'+uw.length+'</span></h2></div><p class="hint" style="margin-bottom:8px">Isi berat barang di paket supaya biaya berat masuk invoice.</p><div class="stack">'+uw.slice(0,8).map(k=>'<div class="pay-li"><span><button type="button" class="linkbtn" data-act="open-pkg" data-id="'+k.id+'">'+k.id+'</button><div class="sub">'+esc(custName(k.customerId))+' · '+k.items.reduce((a,x)=>a+x.qty,0)+' pcs</div></span><button type="button" class="btn btn-soft sm" data-act="open-pkg" data-id="'+k.id+'">Isi berat</button></div>').join('')+(uw.length>8?'<p class="muted">Dan '+(uw.length-8)+' paket lain.</p>':'')+'</div></section>':'')+
  (ww.length?'<section class="card pad" style="margin-bottom:16px"><div class="sec-head"><h2 class="h2">Menunggu penimbangan <span class="cnt">'+ww.length+'</span></h2></div><p class="hint" style="margin-bottom:8px">Order ini memakai penimbangan satu kali per invoice. Timbang di detail order dulu, setelah itu barangnya bisa dipacking.</p><div class="stack">'+ww.slice(0,8).map(o=>'<div class="pay-li"><span><button type="button" class="linkbtn" data-act="open-order" data-id="'+o.id+'">'+o.id+'</button><div class="sub">'+esc(custName(o.customerId))+' · '+o.items.filter(i=>i.status!=='cancelled').reduce((a,i)=>a+i.qty,0)+' pcs</div></span><button type="button" class="btn btn-soft sm" data-act="open-order" data-id="'+o.id+'">Timbang</button></div>').join('')+(ww.length>8?'<p class="muted">Dan '+(ww.length-8)+' order lain.</p>':'')+'</div></section>':'')+
  '<section class="card pad" style="margin-bottom:16px"><div class="sec-head"><h2 class="h2">Siap dipacking <span class="cnt">'+n+'</span></h2></div>'+(G.length&&!ui.pkCust?'<div class="filters"><label class="field grow" for="f-pkq">Cari customer<input id="f-pkq" type="search" data-bind="pkQ" value="'+esc(ui.pkQ)+'" placeholder="Nama atau nomor WhatsApp"></label></div>':'')+'<div id="readybox">'+readyPanel()+'</div></section>'+
  '<h2 class="h2" style="margin-bottom:12px">Daftar paket</h2><div id="list">'+packagesList()+'</div>';
}
function modalPkg(m){
  const k=pkgById(m.id);if(!k)return modalGone();
  const c=custById(k.customerId),sug=pkgSuggest(k),its=pkgItems(k);
  return '<form id="pkgForm" class="modal wide" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1" novalidate autocomplete="off"><div class="mh"><div><div class="eyebrow">Paket · '+shipId(k)+'</div><h1 id="mt" class="mt">'+k.id+'</h1><div class="muted">'+esc(c?c.name:'-')+'</div></div>'+closeBtn+'</div><div class="mb"><div id="pkgErr" class="err" role="alert" hidden></div><div class="pills">'+pill(PKST[k.status][0],PKST[k.status][1])+pill(shLabel(k.ship.status,k.ship),SHST[k.ship.status][1])+'</div>'+
  '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Barang</th><th>Order</th><th class="r">Qty</th></tr></thead><tbody>'+its.map(r=>'<tr><td data-label="Barang"><strong>'+esc(r.i.name)+'</strong><div class="sub">'+esc(r.i.variant)+'</div></td><td data-label="Order"><button type="button" class="linkbtn" data-act="open-order" data-id="'+r.o.id+'">'+r.o.id+'</button></td><td data-label="Qty" class="r num">'+r.x.qty+'</td></tr>').join('')+'</tbody></table></div>'+
  pkgWBox(k)+
  '<div class="row2"><label class="field" for="pm-w">Berat paket (gr)<input id="pm-w" type="number" min="0" step="1" inputmode="numeric" value="'+(k.grams||'')+'">'+(sug>0?'<span class="hint">Perkiraan dari berat barang: '+fmtW(sug)+'</span>':'')+'</label><label class="field" for="pm-s">Status packing<select id="pm-s">'+Object.keys(PKST).map(s=>'<option value="'+s+'" '+(k.status===s?'selected':'')+'>'+PKST[s][0]+'</option>').join('')+'</select></label></div>'+
  feeSection(k)+'<label class="field" for="pm-n">Catatan packing<textarea id="pm-n">'+esc(k.note||'')+'</textarea><span class="hint">Foto packing butuh penyimpanan file di versi aslinya, belum ada di prototipe ini.</span></label><div><div class="h3">Riwayat</div><ul class="hist">'+k.history.slice().reverse().map(h=>'<li><time>'+fmtDT(h.t)+'</time><span>'+esc(h.text)+'</span></li>').join('')+'</ul></div></div><div class="mf"><div class="grp">'+(k.ship.status==='waiting'?'<button type="button" class="btn btn-danger" data-act="del-pkg" data-id="'+k.id+'">'+ic('trash',16)+' Hapus paket</button>':'')+'</div><div class="grp"><button type="button" class="btn btn-ghost" data-act="close-modal">Tutup</button>'+'<button type="button" class="btn btn-ghost" data-act="open-ship" data-id="'+k.id+'">'+ic('truck',16)+' Pengiriman</button>'+'<button class="btn btn-primary" type="submit">Simpan</button></div></div></form>';
}
function pkgWBox(k){
  const L=[...new Set(k.items.map(x=>x.orderId))].map(orderById).filter(o=>o&&isBatchOrd(o));
  if(!L.length)return '';
  return '<div class="box"><div class="h3">Penimbangan barang di paket ini</div><p class="hint" style="margin-bottom:10px">Berat barang dalam paket ini per order, dalam kg. Biaya berat dihitung dari angka ini dan masuk invoice order tersebut.</p><div class="row2">'+L.map(o=>{const g=pkgW(k,o.id),t=g>0?totals(o).brows.find(b=>b.pid===k.id):null;return '<label class="field" for="pmw-'+o.id+'">'+o.id+' · berat (kg)<input id="pmw-'+o.id+'" data-pmw="'+o.id+'" type="text" inputmode="decimal" autocomplete="off" placeholder="mis. 1,25" value="'+(g>0?String(g/1000).replace('.',','):'')+'">'+(t?'<span class="hint">Biaya berat paket ini '+fmtRp(t.w.fee+t.vfee)+'</span>':'<span class="hint">Belum ditimbang</span>')+'</label>';}).join('')+'</div></div>';
}
function feeSection(k){
  const ords=[...new Set(k.items.map(x=>x.orderId))],tot=(k.fees||[]).reduce((s,f)=>s+f.amount,0),opts=db.settings.packOpts||[];
  return '<div class="box"><div class="h3">Biaya packing (opsional)</div><p class="hint" style="margin-bottom:10px">Isi hanya jika barang tertentu butuh packing tambahan. Biaya masuk ke tagihan order yang dipilih.</p>'+
  ((k.fees||[]).length?'<div class="stack" style="margin-bottom:10px">'+k.fees.map(f=>'<div class="pay-li"><span>'+esc(f.label)+'<div class="sub">'+f.orderId+'</div></span><span><b>'+fmtRp(f.amount)+'</b> <button type="button" class="icon-btn sm" data-act="rm-pfee" data-k="'+k.id+'" data-f="'+f.id+'" aria-label="Hapus biaya '+esc(f.label)+'">'+ic('trash',16)+'</button></span></div>').join('')+'<div class="pay-li"><span><strong>Total biaya packing</strong></span><b>'+fmtRp(tot)+'</b></div></div>':'')+
  '<div class="row2"><label class="field" for="pf-opt">Pilihan cepat<select id="pf-opt"><option value="">Lainnya (isi sendiri)</option>'+opts.map((o,i)=>'<option value="'+i+'">'+esc(o.name)+' · '+fmtRp(o.price)+'</option>').join('')+'</select></label><label class="field" for="pf-ord">Untuk order<select id="pf-ord">'+ords.map(x=>'<option>'+x+'</option>').join('')+'</select></label></div>'+
  '<div class="row2" style="margin-top:10px"><label class="field" for="pf-label">Keterangan<input id="pf-label" placeholder="mis. Bubble wrap tebal"></label><label class="field" for="pf-amt">Biaya (Rp)<input id="pf-amt" type="number" min="0" step="1" inputmode="numeric"></label></div><div style="margin-top:10px"><button type="button" class="btn btn-soft sm" data-act="add-pfee" data-id="'+k.id+'">'+ic('plus',16)+' Tambah biaya packing</button></div></div>';
}
function savePkg(){
  const k=pkgById(ui.modal.id);if(!k)return;
  let w=Math.round(num($('#pm-w').value));const s=$('#pm-s').value,ws=[];let badw='';
  document.querySelectorAll('[data-pmw]').forEach(el=>{const raw=el.value.trim(),g=raw===''?0:Math.round(num(raw)*1000);if(raw!==''&&(!(g>0)||g>500000)){badw='Berat '+el.dataset.pmw+' tidak valid. Isi dalam kg, mis. 1,25.';return;}ws.push([el.dataset.pmw,g]);});
  if(badw){showErr([badw],'#pkgErr');return;}
  const oldSum=k.items.reduce((a,x)=>a+(+x.g||0),0),newSum=oldSum+ws.reduce((a,x)=>a+x[1]-pkgW(k,x[0]),0);
  if(newSum!==oldSum&&(w===0||w===oldSum))w=newSum;
  const errs=pkgChk(k,s,w);
  if(errs.length){showErr(errs,'#pkgErr');return;}
  ws.forEach(([oid,g])=>{if(g===pkgW(k,oid))return;const o=orderById(oid);if(!o)return;const bf=totals(o).total;setPkgW(k,oid,g);pkgHist(k,'Berat '+oid+': '+(g>0?fmtW(g):'dikosongkan'));hist(o,'Ditimbang di '+k.id+': '+(g>0?fmtW(g):'dikosongkan')+' (total '+fmtRp(bf)+' menjadi '+fmtRp(totals(o).total)+')');logEvt(o.id+' ditimbang di '+k.id,o.id);});

  if(w!==(k.grams||0)){k.grams=w;pkgHist(k,'Berat paket '+fmtW(w));}
  const note=$('#pm-n').value.trim();if(note!==(k.note||'')){k.note=note;pkgHist(k,'Catatan packing diubah');}
  if(s!==k.status){k.status=s;pkgHist(k,'Status packing: '+PKST[s][0]);logEvt(k.id+' · '+PKST[s][0]);}
  saveDB();ui.modal=null;toast('Paket disimpan');refresh();
}

/* pengiriman */
function shipItems(){return db.packages.slice();}
function shippingList(){
  const q=ui.sQ.trim().toLowerCase(),base=shipItems();
  if(!base.length)return empty('Belum ada paket','Buat paket di Packing, lalu atur pengirimannya di sini.','Buka packing','nav','data-page="packing"');
  const L=base.filter(k=>(ui.sF==='all'||(ui.sF==='active'?['delivered','done'].indexOf(k.ship.status)<0:k.ship.status===ui.sF))&&(!q||(shipId(k)+' '+k.id+' '+custName(k.customerId)+' '+(k.ship.tracking||'')).toLowerCase().indexOf(q)>=0)).sort((a,b)=>a.id<b.id?1:-1);
  if(!L.length)return empty('Tidak ada pengiriman yang cocok','Ubah filter atau kata kunci.','','');
  const pg=paged(L,'s');
  return '<div class="card pad"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Pengiriman</th><th>Customer</th><th class="r">Berat</th><th>Metode dan resi</th><th class="r">Biaya</th><th>Status</th><th></th></tr></thead><tbody>'+pg.rows.map(k=>{
    const s=k.ship;
    return '<tr><td data-label="Pengiriman"><button class="linkbtn" data-act="open-ship" data-id="'+k.id+'">'+shipId(k)+'</button><div class="sub">'+k.id+'</div></td><td data-label="Customer">'+esc(custName(k.customerId))+'</td><td data-label="Berat" class="r num">'+fmtW(k.grams||0)+'</td><td data-label="Metode"><div>'+esc(s.method||'—')+'</div><div class="sub">'+(s.tracking?esc(s.tracking):'Belum ada resi')+'</div></td><td data-label="Biaya" class="r num">'+(s.cost>0?fmtRp(s.cost):'—')+'</td><td data-label="Status">'+pill(shLabel(s.status,s),SHST[s.status][1])+'</td><td class="w-act"><button class="btn btn-soft sm" data-act="open-ship" data-id="'+k.id+'">Update</button></td></tr>';
  }).join('')+'</tbody></table></div>'+pager('s',pg)+'</div>';
}
function pageShipping(){
  return pageHead('Fulfillment','Pengiriman','')+
  '<div class="filters"><label class="field grow" for="f-sq">Cari<input id="f-sq" type="search" data-bind="sQ" value="'+esc(ui.sQ)+'" placeholder="ID pengiriman, paket, customer, atau nomor resi"></label><label class="field" for="f-sf">Status<select id="f-sf" data-bind="sF"><option value="all">Semua</option><option value="active" '+(ui.sF==='active'?'selected':'')+'>Belum terkirim</option>'+SHORDER.map(s=>'<option value="'+s+'" '+(ui.sF===s?'selected':'')+'>'+SHST[s][0]+'</option>').join('')+'</select></label></div><p class="hint" style="margin-bottom:12px">Status diperbarui manual. Pelacakan otomatis belum tersambung ke ekspedisi.</p><div id="list">'+shippingList()+'</div>';
}
function modalShip(m){
  const k=pkgById(m.id);if(!k)return modalGone();
  const c=custById(k.customerId),s=k.ship,fl=flowOf(s.method).slice();if(fl.indexOf(s.status)<0)fl.push(s.status);
  return '<form id="shipForm" class="modal wide" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1" novalidate autocomplete="off"><div class="mh"><div><div class="eyebrow">'+k.id+' · '+fmtW(k.grams||0)+'</div><h1 id="mt" class="mt">'+shipId(k)+'</h1><div class="muted">'+esc(c?c.name:'-')+'</div></div>'+closeBtn+'</div><div class="mb"><div id="shipErr" class="err" role="alert" hidden></div>'+
  '<div class="box"><div class="h3">Alamat tujuan</div><p>'+(c&&c.address?esc(c.address)+(c.city?', '+esc(c.city):''):'<span class="muted">Alamat belum diisi. Lengkapi di data customer.</span>')+'</p></div>'+
  '<div class="row2"><label class="field" for="sh-method">Metode<select id="sh-method">'+SHIP_METHODS.map(x=>'<option '+(s.method===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label><label class="field" for="sh-status">Status<select id="sh-status">'+optHtml(fl,s.status,s)+'</select></label></div>'+
  '<div class="row2"><label class="field" for="sh-track">Nomor resi atau kode paket<input id="sh-track" value="'+esc(s.tracking)+'"></label><label class="field" for="sh-cost">Biaya kirim internal (Rp)<input id="sh-cost" type="number" min="0" step="1" inputmode="numeric" value="'+(s.cost||'')+'"><span class="hint">Biaya kita sendiri, tidak masuk tagihan customer.</span></label></div>'+
  '<div class="row2"><label class="field" for="sh-sdate">Tanggal berangkat atau kirim<input id="sh-sdate" type="date" value="'+esc(s.shipDate)+'"></label><label class="field" for="sh-adate">Tanggal tiba atau diterima customer<input id="sh-adate" type="date" value="'+esc(s.arriveDate)+'"></label></div>'+
  '<div class="box"><div class="h3">Pengantaran atau pengambilan</div><label class="field" for="sh-deliv">Cara paket sampai ke customer<select id="sh-deliv">'+DELIV.map(x=>'<option value="'+x[0]+'" '+(delivOf(s)===x[0]?'selected':'')+'>'+x[1]+'</option>').join('')+'</select></label>'+
  '<div id="dv-courier" class="row2" style="margin-top:10px" '+(delivOf(s)==='courier'?'':'hidden')+'><label class="field" for="sh-courier">Kurir<select id="sh-courier"><option value="">Belum dipilih</option>'+COURIERS.map(x=>'<option '+(s.courier===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label></div>'+
  '<div id="dv-other" style="margin-top:10px" '+(delivOf(s)==='other'?'':'hidden')+'><label class="field" for="sh-courier2">Nama kurir<input id="sh-courier2" maxlength="40" value="'+esc(delivOf(s)==='other'?s.courier:'')+'" placeholder="mis. Kurir toko, Lalamove, ojek langganan"></label></div>'+
  '<div id="dv-link" style="margin-top:10px" '+(delivOf(s)==='pickup'?'hidden':'')+'><label class="field" for="sh-link">Link checkout atau pelacakan untuk customer (opsional untuk kurir lain)<input id="sh-link" type="url" inputmode="url" value="'+esc(s.checkoutUrl)+'" placeholder="https://..."></label><p class="hint" style="margin-top:8px">Customer membayar kurir sendiri, jadi biayanya tidak masuk tagihan order. Pemesanan kurir dilakukan manual.</p></div>'+
  '<div id="dv-pickup" style="margin-top:10px" '+(delivOf(s)==='pickup'?'':'hidden')+'><label class="field" for="sh-pickup">Lokasi dan jam pengambilan<textarea id="sh-pickup" maxlength="300" placeholder="mis. Ambil di rumah, Jl. Mawar 5, Senin sampai Jumat 10.00 sampai 17.00">'+esc(s.pickup||'')+'</textarea></label><p class="hint" style="margin-top:8px">Tidak ada ongkir kurir. Status Siap diambil customer berarti paket menunggu di lokasi ini.</p></div>'+
  '<div style="margin-top:10px"><button type="button" class="btn btn-soft sm" data-act="copy-ckout" data-id="'+k.id+'">'+ic('copy',16)+' Salin pesan untuk customer</button></div></div>'+
  '<label class="field" for="sh-notes">Catatan pengiriman<textarea id="sh-notes">'+esc(s.notes)+'</textarea></label><div><div class="h3">Riwayat tracking</div>'+(s.history.length?'<ul class="hist">'+s.history.slice().reverse().map(h=>'<li><time>'+fmtDT(h.t)+'</time><span>'+esc(h.text)+'</span></li>').join('')+'</ul>':'<p class="muted">Belum ada perubahan status.</p>')+'</div></div><div class="mf"><button type="button" class="btn btn-ghost" data-act="open-pkg" data-id="'+k.id+'">Lihat paket</button><div class="grp"><button type="button" class="btn btn-ghost" data-act="close-modal">Tutup</button><button class="btn btn-primary" type="submit">Simpan</button></div></div></form>';
}
function saveShip(){
  const k=pkgById(ui.modal.id);if(!k)return;
  const st=$('#sh-status').value,method=$('#sh-method').value,track=$('#sh-track').value.trim(),cost=Math.round(num($('#sh-cost').value)),sd=$('#sh-sdate').value,ad=$('#sh-adate').value,notes=$('#sh-notes').value.trim(),deliv=$('#sh-deliv').value,courier=deliv==='courier'?$('#sh-courier').value:deliv==='other'?$('#sh-courier2').value.trim():'',pickup=deliv==='pickup'?$('#sh-pickup').value.trim():'',link=deliv==='pickup'?'':$('#sh-link').value.trim(),errs=[];
  if(cost<0)errs.push('Biaya kirim tidak boleh negatif.');
  if(needsReady(method,st)&&k.status!=='ready')errs.push('Paket harus berstatus Siap kirim di Packing sebelum dikirim ke customer.');
  if(needsShipDate(method,st)&&!sd)errs.push('Isi tanggal berangkat atau kirim.');
  if((st==='delivered'||st==='done')&&!ad)errs.push('Isi tanggal tiba atau diterima customer.');
  if(sd&&ad&&ad<sd)errs.push('Tanggal tiba tidak boleh sebelum tanggal berangkat.');
  if(st==='to_customer'&&deliv==='courier'&&!courier)errs.push('Pilih kurir untuk pengantaran ke customer.');
  if(st==='to_customer'&&deliv==='other'&&!courier)errs.push('Isi nama kurir.');
  if(st==='to_customer'&&deliv==='pickup'&&!pickup)errs.push('Isi lokasi dan jam pengambilan.');
  if(deliv==='other'&&courier.length>40)errs.push('Nama kurir maksimal 40 karakter.');
  if(link&&!/^https?:\/\/\S+$/i.test(link))errs.push('Link checkout harus diawali http:// atau https://.');
  if(track){const dup=db.packages.find(x=>x.id!==k.id&&x.ship.tracking&&x.ship.tracking.toLowerCase()===track.toLowerCase());if(dup)errs.push('Nomor resi ini sudah dipakai paket '+dup.id+'.');}
  if(errs.length){showErr(errs,'#shipErr');return;}
  const s=k.ship,prevSt=s.status;
  if(s.status!==st){
    const lb=shLabel(st,{deliv});
    s.history.push({t:new Date().toISOString(),status:st,text:lb});
    pkgHist(k,'Pengiriman: '+lb);logEvt(shipId(k)+' · '+lb);
    k.items.forEach(x=>{const o=orderById(x.orderId);if(o)hist(o,'Paket '+k.id+': '+lb);});
  }
  if(deliv==='pickup'&&delivOf(s)!=='pickup')pkgHist(k,'Diambil sendiri oleh customer');
  else if(courier!==s.courier&&courier)pkgHist(k,'Kurir: '+courier);
  Object.assign(s,{status:st,method,tracking:track,cost,shipDate:sd,arriveDate:ad,notes,deliv,courier,pickup,checkoutUrl:link});
  const wasDone=(st==='delivered'||st==='done')&&prevSt!==st&&prevSt!=='delivered'&&prevSt!=='done';
  saveDB();ui.modal=null;toast('Pengiriman diperbarui');
  if(wasDone){const o=k.items.map(x=>orderById(x.orderId)).find(x=>x&&!db.reviews.some(r=>r.orderId===x.id));if(o){ensureToken(o);saveDB();ui.modal={type:'tracklink',id:o.id,deliver:true};}}
  refresh();if(ui.modal)renderModal();
}
/* ---------- keuangan ---------- */
const LCATS=['Tiket dan perjalanan','Biaya operasional','Bahan packing','Iklan dan promosi','Gaji atau upah','Lainnya'];
const LIN='Pemasukan lain',CAPIN='Modal masuk',CAPOUT='Prive (tarik modal)';
const isCap=c=>c===CAPIN||c===CAPOUT,isInCat=c=>c===LIN||c===CAPIN;
function newLedId(){db.seq.l=(db.seq.l||0)+1;return 'LED-'+pad(db.seq.l,4);}
function finData(a,b){
  const inR=d=>d>=a&&d<=b,F={cash:[],rev:[],buy:[],ship:[],ops:[],oin:[]};
  db.orders.forEach(o=>{
    if(!o.cancelled&&inR(o.date))F.rev.push({date:o.date,amount:totals(o).total,ref:o.id,note:custName(o.customerId)});
    o.items.forEach(i=>{if(!buyable(o,i))return;const d=i.boughtOn||o.date;if(!inR(d))return;const unit=i.actual!=null?i.actual:i.rmb;F.buy.push({date:d,amount:Math.round(i.qty*unit*(isIdr(i)?1:o.rate)),ref:o.id,note:i.name});});
  });
  db.packages.forEach(k=>{const c=k.ship.cost||0,d=k.ship.shipDate||k.created.slice(0,10);if(c>0&&inR(d))F.ship.push({date:d,amount:c,ref:k.id,note:'Pengiriman '+shipId(k)});});
  db.payments.forEach(p=>{if(!inR(p.date))return;F.cash.push(p.type==='Refund'?{date:p.date,kind:'out',cat:'Refund',amount:p.amount,ref:p.orderId,note:custName(p.customerId)}:{date:p.date,kind:'in',cat:'Pembayaran customer',amount:p.amount,ref:p.orderId,note:custName(p.customerId)+' · '+p.type});});
  db.ledger.forEach(e=>{if(!inR(e.date))return;const r={date:e.date,kind:e.kind,cat:e.cat,amount:e.amount,ref:e.id,note:e.note};F.cash.push(r);if(!isCap(e.cat))(e.kind==='in'?F.oin:F.ops).push(r);});
  F.buy.forEach(x=>F.cash.push({date:x.date,kind:'out',cat:'Pembelian barang',amount:x.amount,ref:x.ref,note:x.note}));
  F.ship.forEach(x=>F.cash.push({date:x.date,kind:'out',cat:'Biaya pengiriman',amount:x.amount,ref:x.ref,note:x.note}));
  const S=l=>l.reduce((s,x)=>s+x.amount,0);
  F.rev$=S(F.rev);F.buy$=S(F.buy);F.ship$=S(F.ship);F.ops$=S(F.ops);F.oin$=S(F.oin);
  F.gross=F.rev$-F.buy$-F.ship$;F.net=F.gross-F.ops$+F.oin$;
  F.cin=S(F.cash.filter(x=>x.kind==='in'));F.cout=S(F.cash.filter(x=>x.kind==='out'));
  return F;
}
const gKey=(d,g)=>{if(g==='day')return d;if(g==='year')return d.slice(0,4);if(g==='month')return d.slice(0,7);const t=new Date(d+'T00:00:00');return iso(addDays(t,-((t.getDay()+6)%7)));};
const gLabel=(k,g)=>g==='day'?fmtDate(k):g==='year'?k:g==='month'?new Date(k+'-01T00:00:00').toLocaleDateString('id-ID',{month:'long',year:'numeric'}):'Minggu '+fmtDate(k);
function groupRows(g,lists){const M={};Object.keys(lists).forEach(f=>lists[f].forEach(x=>{const k=gKey(x.date,g);M[k]=M[k]||{};M[k][f]=(M[k][f]||0)+x.amount;}));return Object.keys(M).sort().reverse().map(k=>({k,v:M[k]}));}
const buyable=(o,i)=>i.status!=='cancelled'&&(isTitip(o)?(o.billGoods===true&&i.rmb>0):i.status!=='pending');
const orderBuy=o=>o.items.reduce((s,i)=>buyable(o,i)?s+Math.round(i.qty*(i.actual!=null?i.actual:i.rmb)*(isIdr(i)?1:o.rate)):s,0);
function finTables(F){
  const g=ui.fG,[a,b]=range(),T=[];
  if(ui.fTab==='pl'){
    const R=groupRows(g,{rev:F.rev,buy:F.buy,ship:F.ship,ops:F.ops,oin:F.oin}).map(r=>{const v=r.v,x=f=>v[f]||0,gr=x('rev')-x('buy')-x('ship');return[gLabel(r.k,g),x('rev'),x('buy'),x('ship'),gr,x('ops'),x('oin'),gr-x('ops')+x('oin')];});
    T.push({title:'Laba rugi',cols:['Periode','Omzet','Modal barang','Biaya kirim','Laba kotor','Operasional','Pemasukan lain','Laba bersih'],types:'tmmmmmmm',rows:R,foot:['Total',F.rev$,F.buy$,F.ship$,F.gross,F.ops$,F.oin$,F.net]});
  }else if(ui.fTab==='cash'){
    const R=groupRows(g,{i:F.cash.filter(x=>x.kind==='in'),o:F.cash.filter(x=>x.kind==='out')}).map(r=>[gLabel(r.k,g),r.v.i||0,r.v.o||0,(r.v.i||0)-(r.v.o||0)]);
    T.push({title:'Ringkasan arus kas',cols:['Periode','Uang masuk','Uang keluar','Selisih'],types:'tmmm',rows:R,foot:['Total',F.cin,F.cout,F.cin-F.cout]});
    T.push({title:'Rincian transaksi kas',cols:['Tanggal','Arah','Kategori','Ref','Keterangan','Jumlah'],types:'ttttte',rows:F.cash.slice().sort((x,y)=>x.date<y.date?1:x.date>y.date?-1:0).map(x=>[x.date,x.kind==='in'?'Masuk':'Keluar',x.cat,x.ref,x.note,x.kind==='in'?x.amount:-x.amount]),page:true});
  }else if(ui.fTab==='order'){
    const os=db.orders.filter(o=>!o.cancelled&&o.date>=a&&o.date<=b).sort((x,y)=>x.date<y.date?1:-1),R=os.map(o=>{const t=totals(o).total,by=orderBuy(o),inf=info(o);return[o.date,o.id,custName(o.customerId),isTitip(o)?'Titip paket':'Jastip beli',t,by,t-by,inf.paid,Math.max(inf.due,0)];});
    T.push({title:'Laporan order',cols:['Tanggal','Order','Customer','Jenis','Omzet','Modal barang','Selisih','Dibayar','Sisa tagihan'],types:'ttttmmmmm',rows:R,page:true,foot:['Total','','','',R.reduce((s,r)=>s+r[4],0),R.reduce((s,r)=>s+r[5],0),R.reduce((s,r)=>s+r[6],0),R.reduce((s,r)=>s+r[7],0),R.reduce((s,r)=>s+r[8],0)]});
  }else if(ui.fTab==='cust'){
    const M={};db.orders.forEach(o=>{if(o.cancelled||o.date<a||o.date>b)return;const m=M[o.customerId]=M[o.customerId]||{n:0,t:0,p:0,d:0},inf=info(o);m.n++;m.t+=inf.total;m.p+=inf.paid;m.d+=Math.max(inf.due,0);});
    const R=Object.keys(M).sort((x,y)=>M[y].t-M[x].t).map(id=>[custName(id),M[id].n,M[id].t,M[id].p,M[id].d]);
    T.push({title:'Laporan per customer',cols:['Customer','Jumlah order','Omzet','Dibayar','Sisa tagihan'],types:'tnmmm',rows:R,page:true,foot:['Total',R.reduce((s,r)=>s+r[1],0),R.reduce((s,r)=>s+r[2],0),R.reduce((s,r)=>s+r[3],0),R.reduce((s,r)=>s+r[4],0)]});
  }else{
    const L=db.ledger.filter(e=>e.date>=a&&e.date<=b).sort((x,y)=>x.date<y.date?1:x.date>y.date?-1:(x.id<y.id?1:-1));
    T.push({title:'Transaksi manual',cols:['Tanggal','ID','Jenis','Kategori','Keterangan','Jumlah',''],types:'tttttma',rows:L.map(e=>[e.date,e.id,isCap(e.cat)?'Modal':e.kind==='in'?'Pemasukan':'Pengeluaran',e.cat,e.note||'',e.amount,e.id]),page:true});
  }
  return T;
}
function finTableHtml(t,first){
  let rows=t.rows,pg=null;
  if(t.page){pg=paged(rows,'f');rows=pg.rows;}
  if(!t.rows.length)return '<div class="card pad" style="margin-bottom:14px"><h2 class="h2" style="margin-bottom:8px">'+t.title+'</h2>'+empty('Belum ada data di periode ini','Ubah periode atau catat transaksi baru.','','')+'</div>';
  const cell=(v,i)=>{const ty=t.types.charAt(i),lb=t.cols[i];if(ty==='m'||ty==='e')return '<td data-label="'+esc(lb)+'" class="r num'+(v<0?' neg':'')+'">'+fmtRp(v)+'</td>';if(ty==='n')return '<td data-label="'+esc(lb)+'" class="r num">'+v+'</td>';if(ty==='a')return '<td class="w-act"><button class="btn btn-ghost sm" data-act="del-led" data-id="'+esc(v)+'">'+ic('trash',16)+' Hapus</button></td>';return '<td data-label="'+esc(lb)+'">'+esc(v)+'</td>';};
  return '<div class="card pad" style="margin-bottom:14px"><h2 class="h2" style="margin-bottom:10px">'+t.title+'</h2><div class="tbl-wrap"><table class="tbl"><thead><tr>'+t.cols.map((c,i)=>'<th'+('mneb'.indexOf(t.types.charAt(i))>=0&&t.types.charAt(i)!=='a'?' class="r"':'')+'>'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(cell).join('')+'</tr>').join('')+'</tbody>'+(t.foot?'<tfoot><tr>'+t.foot.map((v,i)=>{const ty=t.types.charAt(i);return '<td class="'+('mne'.indexOf(ty)>=0?'r num':'')+'"><strong>'+(ty==='m'||ty==='e'?fmtRp(v):ty==='n'?v:esc(v))+'</strong></td>';}).join('')+'</tr></tfoot>':'')+'</table></div>'+(pg?pager('f',pg):'')+'</div>';
}
function financeBody(){const F=finData(...range());return finTables(F).map(finTableHtml).join('');}
function finCsv(){
  const F=finData(...range()),q=v=>{v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;};
  return finTables(F).map(t=>{const keep=t.cols.map((c,i)=>t.types.charAt(i)!=='a'?i:-1).filter(i=>i>=0);return [t.title].concat([keep.map(i=>q(t.cols[i])).join(',')],t.rows.map(r=>keep.map(i=>q(r[i])).join(',')),t.foot?[keep.map(i=>q(t.foot[i])).join(',')]:[]).join('\n');}).join('\n\n');
}
function pageFinance(){
  const [a,b]=range(),F=finData(a,b),A=finData('0000-01-01','9999-12-31');
  const recv=db.orders.filter(o=>!o.cancelled).reduce((s,o)=>s+Math.max(info(o).due,0),0);
  const cards=[['card','Omzet',F.rev$],['plus','Uang masuk',F.cin],['cart','Uang keluar',F.cout],['chart','Laba kotor',F.gross],['chart','Laba bersih',F.net],['orders','Piutang (semua waktu)',recv],['card','Saldo kas (semua waktu)',A.cin-A.cout]];
  const tabs=[['pl','Laba rugi'],['cash','Arus kas'],['order','Order'],['cust','Customer'],['cost','Transaksi manual']];
  const grp=ui.fTab==='pl'||ui.fTab==='cash'?'<label class="field" for="f-fg">Kelompokkan<select id="f-fg" data-bind="fG">'+[['day','Harian'],['week','Mingguan'],['month','Bulanan'],['year','Tahunan']].map(x=>'<option value="'+x[0]+'" '+(ui.fG===x[0]?'selected':'')+'>'+x[1]+'</option>').join('')+'</select></label>':'';
  return pageHead('Keuangan','Laporan keuangan','<button class="btn btn-soft" data-act="copy-csv">'+ic('copy',16)+' Salin CSV</button><button class="btn btn-primary" data-act="add-led">'+ic('plus',16)+' Catat transaksi</button>')+
  '<div class="perbar"><label class="field" for="f-period">Periode<select id="f-period" data-bind="period">'+Object.keys(PERLABEL).map(k=>'<option value="'+k+'" '+(ui.period===k?'selected':'')+'>'+PERLABEL[k]+'</option>').join('')+'</select></label>'+(ui.period==='custom'?'<label class="field" for="f-from">Dari<input id="f-from" type="date" data-bind="from" value="'+esc(ui.from)+'"></label><label class="field" for="f-to">Sampai<input id="f-to" type="date" data-bind="to" value="'+esc(ui.to)+'"></label>':'')+grp+'</div>'+
  '<section class="stats">'+cards.map(c=>'<div class="stat" style="cursor:default"><span class="stat-ic">'+ic(c[0],18)+'</span><span class="stat-v num'+(c[2]<0?' neg':'')+'">'+fmtRp(c[2])+'</span><span class="stat-l">'+c[1]+'</span></div>').join('')+'</section>'+
  '<p class="hint" style="margin-bottom:12px">Omzet adalah total tagihan order aktif pada tanggal order. Uang masuk hanya pembayaran yang sudah diterima, jadi keduanya tidak dicampur. Modal barang dihitung dari harga beli aktual (atau harga order) dikali kurs order. Biaya kirim diambil dari data Pengiriman. Selisih omzet dan uang masuk muncul sebagai piutang. Modal masuk dan prive hanya memengaruhi saldo kas, bukan laba.</p>'+
  '<div class="chips" role="group" aria-label="Jenis laporan">'+tabs.map(t=>'<button class="chip" data-act="fin-tab" data-v="'+t[0]+'" aria-pressed="'+(ui.fTab===t[0])+'">'+t[1]+'</button>').join('')+'</div><div id="list">'+financeBody()+'</div>';
}
function modalLedger(){
  return '<form id="ledForm" class="modal" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1" novalidate autocomplete="off"><div class="mh"><div><div class="eyebrow">Keuangan</div><h1 id="mt" class="mt">Catat transaksi</h1></div>'+closeBtn+'</div><div class="mb"><div id="ledErr" class="err" role="alert" hidden></div><p class="muted">Untuk biaya di luar order (bahan packing, iklan, gaji), pemasukan lain, dan modal pemilik. Modal masuk dan prive hanya mengubah saldo kas, tidak mengubah laba. Pembayaran customer dicatat dari menu Pembayaran dan biaya kirim dari menu Pengiriman.</p>'+
  '<div class="row2"><label class="field" for="lf-cat">Kategori<select id="lf-cat"><optgroup label="Pengeluaran">'+LCATS.map(x=>'<option>'+x+'</option>').join('')+'</optgroup><optgroup label="Pemasukan"><option>'+LIN+'</option></optgroup><optgroup label="Modal pemilik (tidak masuk laba)"><option>'+CAPIN+'</option><option>'+CAPOUT+'</option></optgroup></select></label><label class="field" for="lf-date">Tanggal<input id="lf-date" type="date" value="'+todayISO()+'"></label></div><label class="field" for="lf-amt">Jumlah (Rp)<input id="lf-amt" type="number" min="0" step="1" inputmode="numeric" placeholder="0"></label><label class="field" for="lf-note">Keterangan<input id="lf-note" placeholder="mis. Lakban dan kardus"></label></div><div class="mf"><button type="button" class="btn btn-ghost" data-act="close-modal">Batal</button><button class="btn btn-primary" type="submit">Simpan</button></div></form>';
}
function saveLedger(){
  const cat=$('#lf-cat').value,date=$('#lf-date').value,av=$('#lf-amt').value.trim(),am=Number(av),note=$('#lf-note').value.trim(),errs=[];
  if(!date)errs.push('Tanggal wajib diisi.');
  if(av===''||!Number.isInteger(am)||am<=0)errs.push('Jumlah harus bilangan bulat lebih dari 0.');
  if(db.ledger.some(e=>e.date===date&&e.cat===cat&&e.amount===am&&(e.note||'')===note))errs.push('Transaksi yang sama persis sudah tercatat.');
  if(errs.length){showErr(errs,'#ledErr');return;}
  const e={id:newLedId(),date,kind:isInCat(cat)?'in':'out',cat,amount:am,note,created:new Date().toISOString()};
  db.ledger.push(e);logEvt((isCap(cat)?'Modal ':e.kind==='in'?'Pemasukan ':'Pengeluaran ')+fmtRp(am)+' · '+cat);saveDB();ui.modal=null;toast('Transaksi '+e.id+' dicatat');refresh();
}

/* ---------- user dan akses ---------- */
const MODS=[['customers','Customer'],['orders','Order dan invoice'],['payments','Pembayaran'],['purchasing','Pembelian'],['receiving','Penerimaan barang'],['packing','Packing'],['shipping','Pengiriman'],['finance','Laporan keuangan'],['settings','Pengaturan bisnis']];
const ROLES=['Super Admin','Admin Indonesia','Admin China'];
const LVL=['Tidak ada','Lihat','Ubah'];
const PAGEMOD={catalog:'orders',customers:'customers',reviews:'customers',orders:'orders','new-order':'orders',payments:'payments',purchasing:'purchasing',receiving:'receiving',packing:'packing',shipping:'shipping',finance:'finance',users:'users'};
const ACT_NEED={'req-make':'orders','req-reject':'orders','req-reopen':'orders','cust-link-new':'customers','cust-link-reset':'customers','add-customer':'customers','edit-customer':'customers','archive-customer':'customers','delete-customer':'customers','cat-add':'orders','cat-edit':'orders','cat-stock':'orders','cat-del':'orders','cat-folders':'orders','cat-import':'orders','cat-move':'orders','cat-fsave':'orders','cat-fdel':'orders','cat-order':'orders','cat-photo-clear':'orders','var-add':'orders','var-bulk':'orders','var-rm':'orders','var-photo-clear':'orders','cat-flag-apply':'orders','delete-order':'orders','order-for':'orders','new-order':'orders','edit-order':'orders','weigh-save':'orders','dup-order':'orders','cancel-order':'orders','react-order':'orders','add-item':'orders','rm-item':'orders','set-type':'orders','rv-set':'customers','rv-dl':'customers','rv-del':'customers',pay:'payments','fill-due':'payments','add-led':'finance','del-led':'finance','recv-save':'receiving','make-pkg':'packing','add-pfee':'packing','rm-pfee':'packing','del-pkg':'packing',settings:'settings','clear-data':'settings','export-data':'settings','restore-demo':'settings','add-user':'users','edit-user':'users','toggle-user':'users','reset-perms':'users'};
const FORM_NEED={orderForm:'orders',custForm:'customers',payForm:'payments',setForm:'settings',pkgForm:'packing',shipForm:'shipping',ledForm:'finance',userForm:'users'};
const NOPERM='Peranmu tidak punya izin untuk tindakan ini.';
const defPerms=()=>{const all={};MODS.forEach(m=>all[m[0]]=2);return{'Super Admin':all,'Admin Indonesia':{customers:2,orders:2,payments:2,purchasing:1,receiving:2,packing:2,shipping:2,finance:1,settings:0},'Admin China':{customers:0,orders:1,payments:0,purchasing:2,receiving:2,packing:1,shipping:0,finance:0,settings:0}};};
const defUsers=()=>[{id:'U-001',name:'Pemilik bawain_pls',email:'pemilik@contoh.id',phone:'0812-0000-0001',role:'Super Admin',active:true},{id:'U-002',name:'Rina Wijaya',email:'rina@contoh.id',phone:'0812-0000-0002',role:'Admin Indonesia',active:true},{id:'U-003',name:'Li Wei',email:'liwei@contoh.id',phone:'0812-0000-0003',role:'Admin China',active:true}];
function curUser(){if(!db||!db.users)return null;return db.users.find(u=>u.id===db.me&&u.active)||db.users.find(u=>u.active&&u.role==='Super Admin')||db.users.find(u=>u.active)||null;}
function can(m,l){const u=curUser();if(!u)return false;if(m==='users')return u.role==='Super Admin';if(u.role==='Super Admin')return true;const r=db.perms&&db.perms[u.role];return ((r&&r[m])||0)>=l;}
const userInit=n=>initials(String(n||'?').replace(/\(.*\)/,'')) || '?';
const validEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
function pageDenied(){return pageHead('Akses','Tidak ada akses','')+'<div class="card pad">'+empty('Peranmu belum punya akses ke halaman ini','Minta Super Admin mengatur hak akses di menu User dan akses.','Kembali ke dashboard','nav','data-page="dashboard"')+'</div>';}
function pageUsers(){
  const tabs=[['users','Pengguna'],['perms','Hak akses'],['log','Log aktivitas']];
  return pageHead('Pengaturan','User dan akses','')+
  '<p class="hint" style="margin-bottom:12px">Akun baru dibuat di Supabase (Authentication, Users), lalu diaktifkan dan diberi peran di sini. Hak akses dijalankan oleh database, bukan hanya disembunyikan di tampilan.</p>'+
  '<div class="chips" role="group" aria-label="Bagian">'+tabs.map(t=>'<button class="chip" data-act="usr-tab" data-v="'+t[0]+'" aria-pressed="'+(ui.aTab===t[0])+'">'+t[1]+'</button>').join('')+'</div><div id="list">'+usersBody()+'</div>';
}
function usersBody(){
  if(ui.aTab==='perms'){
    const R=ROLES.slice(1);
    return '<div class="card pad"><div class="sec-head"><h2 class="h2">Hak akses per peran</h2><button class="btn btn-ghost sm" data-act="reset-perms">Kembalikan ke bawaan</button></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Modul</th><th>Super Admin</th>'+R.map(r=>'<th>'+r+'</th>').join('')+'</tr></thead><tbody>'+MODS.map(m=>'<tr><td data-label="Modul"><strong>'+m[1]+'</strong></td><td data-label="Super Admin"><span class="muted">Ubah (tetap)</span></td>'+R.map(r=>'<td data-label="'+r+'"><select id="pm-'+r.replace(/\W/g,'')+'-'+m[0]+'" data-perm="'+r+'|'+m[0]+'" aria-label="'+m[1]+' untuk '+r+'">'+LVL.map((l,i)=>'<option value="'+i+'" '+(((db.perms[r]||{})[m[0]]||0)===i?'selected':'')+'>'+l+'</option>').join('')+'</select></td>').join('')+'</tr>').join('')+'<tr><td data-label="Modul"><strong>User dan akses</strong></td><td colspan="3" data-label="Akses"><span class="muted">Hanya Super Admin</span></td></tr></tbody></table></div><p class="hint" style="margin-top:10px">Lihat berarti hanya membaca. Ubah berarti boleh menambah, mengedit, dan menghapus. Catatan: harga di order dan angka di dashboard belum bisa disembunyikan per kolom.</p></div>';
  }
  if(ui.aTab==='log'){
    const L=db.log.slice().sort((a,b)=>a.t<b.t?1:-1);
    if(!L.length)return '<div class="card pad">'+empty('Belum ada aktivitas','Perubahan data akan tercatat di sini.','','')+'</div>';
    const pg=paged(L,'a');
    return '<div class="card pad"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Waktu</th><th>Oleh</th><th>Aktivitas</th></tr></thead><tbody>'+pg.rows.map(l=>'<tr><td data-label="Waktu">'+fmtDT(l.t)+'</td><td data-label="Oleh">'+(l.by?esc(l.by):'<span class="muted">—</span>')+'</td><td data-label="Aktivitas">'+esc(l.text)+'</td></tr>').join('')+'</tbody></table></div>'+pager('a',pg)+'</div>';
  }
  const me=curUser();
  return '<div class="card pad"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Nama</th><th>Email</th><th>Telepon</th><th>Peran</th><th>Status</th><th></th></tr></thead><tbody>'+db.users.map(u=>'<tr><td data-label="Nama"><strong>'+esc(u.name)+'</strong>'+(me&&me.id===u.id?' '+pill('Anda','sand'):'')+'</td><td data-label="Email">'+esc(u.email)+'</td><td data-label="Telepon">'+esc(u.phone||'—')+'</td><td data-label="Peran">'+pill(u.role,u.role==='Super Admin'?'rose':'sand')+'</td><td data-label="Status">'+pill(u.active?'Aktif':'Nonaktif',u.active?'ok':'mute')+'</td><td class="w-act"><button class="btn btn-soft sm" data-act="edit-user" data-id="'+u.id+'">Edit</button> <button class="btn btn-ghost sm" data-act="toggle-user" data-id="'+u.id+'">'+(u.active?'Nonaktifkan':'Aktifkan')+'</button></td></tr>').join('')+'</tbody></table></div></div>';
}
const activeSA=()=>db.users.filter(u=>u.active&&u.role==='Super Admin');
function modalUser(m){
  const u=m.id?db.users.find(x=>x.id===m.id):{name:'',email:'',phone:'',role:'Admin Indonesia',active:true};if(!u)return modalGone();
  return '<form id="userForm" class="modal" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1" novalidate autocomplete="off"><div class="mh"><div><div class="eyebrow">'+(m.id||'Pengguna baru')+'</div><h1 id="mt" class="mt">'+(m.id?'Edit pengguna':'Tambah pengguna')+'</h1></div>'+closeBtn+'</div><div class="mb"><div id="userErr" class="err" role="alert" hidden></div>'+
  '<label class="field" for="uf-name">Nama lengkap<input id="uf-name" value="'+esc(u.name)+'"></label><div class="row2"><label class="field" for="uf-email">Email<input id="uf-email" readonly type="email" inputmode="email" value="'+esc(u.email)+'"></label><label class="field" for="uf-phone">Nomor telepon<input id="uf-phone" type="tel" inputmode="tel" value="'+esc(u.phone||'')+'"></label></div>'+
  '<div class="row2"><label class="field" for="uf-role">Peran<select id="uf-role">'+ROLES.map(r=>'<option '+(u.role===r?'selected':'')+'>'+r+'</option>').join('')+'</select></label><label class="check" for="uf-active" style="align-self:end;height:42px"><input id="uf-active" type="checkbox" '+(u.active?'checked':'')+'> Akun aktif</label></div></div><div class="mf"><button type="button" class="btn btn-ghost" data-act="close-modal">Batal</button><button class="btn btn-primary" type="submit">Simpan</button></div></form>';
}
function userErrs(v,id){
  const e=[];
  if(!v.name)e.push('Nama wajib diisi.');
  if(!v.email)e.push('Email wajib diisi.');else if(!validEmail(v.email))e.push('Format email belum benar.');
  else if(db.users.some(x=>x.id!==id&&x.email.toLowerCase()===v.email.toLowerCase()))e.push('Email ini sudah dipakai pengguna lain.');
  return e;
}
function saveUser(){
  const id=ui.modal.id,v={name:$('#uf-name').value.trim(),email:$('#uf-email').value.trim(),phone:$('#uf-phone').value.trim(),role:$('#uf-role').value,active:$('#uf-active').checked},errs=userErrs(v,id),old=id&&db.users.find(x=>x.id===id);
  if(old&&old.role==='Super Admin'&&old.active&&(v.role!=='Super Admin'||!v.active)&&activeSA().length<=1)errs.push('Harus ada minimal satu Super Admin yang aktif.');
  if(old&&curUser()&&old.id===curUser().id&&!v.active)errs.push('Akun yang sedang dipakai tidak bisa dinonaktifkan.');
  if(errs.length){showErr(errs,'#userErr');return;}
  if(old){Object.assign(old,v);logEvt('Pengguna diperbarui: '+v.name+' ('+v.role+')');}
  else{db.seq.u=(db.seq.u||3)+1;db.users.push(Object.assign({id:'U-'+pad(db.seq.u,3)},v));logEvt('Pengguna baru: '+v.name+' ('+v.role+')');}
  saveDB();ui.modal=null;toast('Pengguna disimpan');buildShell();refresh();
}
function modalProfile(){
  const u=curUser();if(!u)return modalGone();
  return '<form id="profileForm" class="modal" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1" novalidate autocomplete="off"><div class="mh"><div><div class="eyebrow">'+pill(u.role,'rose')+'</div><h1 id="mt" class="mt">Profil saya</h1></div>'+closeBtn+'</div><div class="mb"><div id="profErr" class="err" role="alert" hidden></div>'+
  '<div class="pr-photo"><span class="pr-av">'+(u.photo&&/^data:image\//.test(u.photo)?'<img src="'+u.photo+'" alt="Foto profil">':esc(userInit(u.name)))+'</span><div><div class="qa"><label class="btn btn-soft sm" for="pr-photo" style="cursor:pointer">Ganti foto</label>'+(u.photo?'<button type="button" class="btn btn-ghost sm" data-act="photo-clear">Hapus foto</button>':'')+'</div><input id="pr-photo" type="file" accept="image/*" hidden><p class="hint" style="margin-top:6px">Foto otomatis dipotong persegi dan dikecilkan.</p></div></div>'+
  '<label class="field" for="pr-name">Nama lengkap<input id="pr-name" value="'+esc(u.name)+'"></label><div class="row2"><label class="field" for="pr-email">Email<input id="pr-email" readonly type="email" inputmode="email" value="'+esc(u.email)+'"></label><label class="field" for="pr-phone">Nomor telepon<input id="pr-phone" type="tel" inputmode="tel" value="'+esc(u.phone||'')+'"></label></div>'+
  '<div class="box"><div class="h3">Akun</div><p class="muted" style="margin-bottom:8px">Masuk sebagai '+esc(u.email)+'</p><button type="button" class="btn btn-ghost sm" data-act="logout">Keluar</button></div>'+
  (can('settings',2)?'<div><button type="button" class="btn btn-soft sm" data-act="settings">Pengaturan bisnis</button></div>':'')+'</div><div class="mf"><button type="button" class="btn btn-ghost" data-act="close-modal">Tutup</button><button class="btn btn-primary" type="submit">Simpan profil</button></div></form>';
}
function avatarShrink(file){
  return new Promise((res,rej)=>{
    if(!/^image\//.test(file.type)){rej(new Error('Pilih file gambar.'));return;}
    if(file.size>15*1024*1024){rej(new Error('Foto terlalu besar (maks. 15 MB).'));return;}
    const fr=new FileReader();fr.onerror=()=>rej(new Error('Foto tidak bisa dibaca.'));
    fr.onload=()=>{const im=new Image();im.onerror=()=>rej(new Error('File ini bukan gambar yang valid.'));im.onload=()=>{const S=256,m=Math.min(im.width,im.height),cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,S,S);x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,S,S);res(cv.toDataURL('image/jpeg',0.85));};im.src=fr.result;};
    fr.readAsDataURL(file);
  });
}
async function setMyPhoto(data){
  const u=curUser();if(!u)return;const old=u.photo||'';
  u.photo=data;
  if(typeof BM!=='undefined'&&BM.TABLES){
    try{const r=await fetch('/api/avatar',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({photo:data})});
      if(!r.ok){const j=await r.json().catch(()=>({}));u.photo=old;toast(j.error||'Foto belum tersimpan. Coba lagi.');if(ui.modal&&ui.modal.type==='profile')renderModal();return;}
    }catch(e){u.photo=old;toast('Koneksi bermasalah. Foto belum tersimpan.');if(ui.modal&&ui.modal.type==='profile')renderModal();return;}
  }
  saveDB();toast(data?'Foto profil disimpan':'Foto profil dihapus');buildShell();if(ui.modal&&ui.modal.type==='profile')renderModal();
}
function purgeOrder(id){
  db.payments=db.payments.filter(p=>p.orderId!==id);
  db.reviews=db.reviews.filter(r=>r.orderId!==id);
  db.packages.forEach(k=>{k.items=k.items.filter(i=>i.orderId!==id);k.fees=(k.fees||[]).filter(f=>f.orderId!==id);});
  db.packages=db.packages.filter(k=>k.items.length);
  db.orders=db.orders.filter(o=>o.id!==id);
}

/* ---------- katalog produk: kategori bertingkat ---------- */
const CAT_MAXD=3;
function catData(){if(!db.catalog)db.catalog={folders:[],items:[]};return db.catalog;}
const catImg=it=>it.photo||(it.pv?'/api/katalog-foto/'+encodeURIComponent(it.id)+'?v='+it.pv:'');
const catFolder=id=>id?catData().folders.find(f=>f.id===id):null;
const imgTag=(u,alt,sz)=>u?'<img src="'+esc(u)+'" alt="'+esc(alt||'')+'" loading="lazy">':'<span class="cat-ph">'+bow(sz||40)+'</span>';
const catThumb=it=>imgTag(catImg(it),it.name);
/* variasi produk: ukuran, rasa, paket, isi per box. Foto dan harga variasi boleh kosong (ikut produk). */
const vList=i=>i.vars||[];
const vImg=(i,v)=>v.photo||(v.pv?'/api/katalog-foto/'+encodeURIComponent(i.id)+'?var='+encodeURIComponent(v.id)+'&v='+v.pv:'');
const iStock=i=>!!i.stock&&(!vList(i).length||vList(i).some(v=>v.stock));
const vPrice=(i,v)=>v&&v.price!=null&&v.price>=0?v.price:i.price;
function priceSpan(i){const L=vList(i),A=L.filter(v=>v.stock),ps=(A.length?A:L).map(v=>vPrice(i,v));return ps.length?{min:Math.min.apply(null,ps),max:Math.max.apply(null,ps)}:{min:i.price,max:i.price};}
const kPrice=i=>{const p=priceSpan(i);return p.min===p.max?fmtRp(p.min):'Mulai '+fmtRp(p.min);};
const vLabel=(i,v)=>[i.variant,v?(i.vlabel?i.vlabel+': ':'')+v.name:''].filter(Boolean).join(', ');
const vWord=i=>(i.vlabel||'variasi').toLowerCase();
/* label produk yang dipilih admin */
const FLAGS=[['promo','Promo'],['trend','Trend'],['rec','Recommended']];
const FSEC={promo:'Promo',trend:'Sedang trend',rec:'Recommended'};
const tagsHtml=i=>{const t=(i.promo?'<span class="tg promo">Promo</span>':'')+(i.trend?'<span class="tg trend">Trend</span>':'')+(i.rec?'<span class="tg rec">Recommended</span>':'');return t?'<span class="pc-tags">'+t+'</span>':'';};
const RESELLER_MSG='Halo admin @bawainpls, saya ingin menanyakan harga reseller.';
const catUrl=()=>location.origin+'/katalog';
function catSt(i){return !i.active?['Disembunyikan','mute']:!iStock(i)?['Habis','warn']:['Tersedia','ok'];}
/* pohon kategori: induk '' = tingkat teratas; induk yang hilang dianggap tingkat teratas */
function catPar(f){return f.parent&&catFolder(f.parent)&&f.parent!==f.id?f.parent:'';}
function catKids(id){return catData().folders.filter(f=>catPar(f)===(id||''));}
function catIds(id){const r=[id],q=[id];let n=0;while(q.length&&n++<200){const c=q.shift();catKids(c).forEach(k=>{if(r.indexOf(k.id)<0){r.push(k.id);q.push(k.id);}});}return r;}
function catPathArr(id){const a=[];let f=catFolder(id),n=0;while(f&&n++<8){a.unshift(f);f=catPar(f)?catFolder(catPar(f)):null;}return a;}
const catPath=id=>catPathArr(id).map(f=>f.name).join(' › ');
function catTree(){const out=[],seen={};const walk=(p,d)=>catKids(p).forEach(f=>{if(seen[f.id]||d>=CAT_MAXD+2)return;seen[f.id]=1;out.push({f,d});walk(f.id,d+1);});walk('',0);return out;}
function catHeight(id){const k=catKids(id);return 1+(k.length?Math.max.apply(null,k.map(x=>catHeight(x.id))):0);}
function catDepth(id){return catPathArr(id).length;}
/* induk yang boleh dipilih untuk kategori id (kosong = kategori baru) */
function catParents(id){
  const h=id?catHeight(id):1,bad=id?catIds(id):[];
  return catTree().filter(x=>bad.indexOf(x.f.id)<0&&x.d+1+h<=CAT_MAXD).map(x=>x.f);
}
function catOrder(){const o={};catTree().forEach((x,n)=>{o[x.f.id]=n;});return o;}
function catNormF(){if(ui.tF!=='all'&&ui.tF!=='none'&&!catFolder(ui.tF))ui.tF='all';return ui.tF;}
function catCount(id,pub){const base=catData().items.filter(i=>!pub||i.active);if(id==='all')return base.length;if(id==='none')return base.filter(i=>!catFolder(i.folderId)).length;const s=catIds(id);return base.filter(i=>s.indexOf(i.folderId)>=0).length;}
function catSortBy(L,s,pub,F){
  const ord=catOrder(),sr=i=>pub&&!iStock(i)?1:0,rr=i=>pub&&i.rec?0:1,own=F&&F!=='all'&&F!=='none'&&catKids(F).length?F:'',fo=i=>i.folderId===own&&own?9998:(ord[i.folderId]===undefined?9999:ord[i.folderId]),cr=i=>i.created||'';
  return L.sort((a,b)=>s==='grp'?(fo(a)-fo(b)||sr(a)-sr(b)||rr(a)-rr(b)):(sr(a)-sr(b)||(s==='low'?priceSpan(a).min-priceSpan(b).min:s==='high'?priceSpan(b).max-priceSpan(a).max:s==='az'?a.name.localeCompare(b.name):(cr(a)<cr(b)?1:cr(a)>cr(b)?-1:0))));
}
function catFilter(items,pub){
  const q=(ui.tQ||'').trim().toLowerCase(),F=catNormF(),ids=(F==='all'||F==='none')?null:catIds(F),fl=pub&&ui.tFlag&&!q?ui.tFlag:'',useF=!(pub&&(q||fl));
  const L=items.filter(i=>(!pub||i.active)&&(!fl||i[fl])&&(!useF||F==='all'||(F==='none'?!catFolder(i.folderId):ids.indexOf(i.folderId)>=0))&&(!q||(i.name+' '+(i.variant||'')+' '+(i.desc||'')+' '+vList(i).map(v=>v.name).join(' ')+' '+catPath(i.folderId)).toLowerCase().indexOf(q)>=0));
  return catSortBy(L,ui.tSort||'grp',pub,F);
}
const SORTS=[['grp','Per kategori'],['new','Terbaru'],['low','Harga terendah'],['high','Harga tertinggi'],['az','Nama A–Z']];
const sortSel=id=>'<label class="field sortf" for="'+id+'"><span class="lbl">Urutkan</span><select id="'+id+'" data-bind="tSort">'+SORTS.map(o=>'<option value="'+o[0]+'"'+((ui.tSort||'grp')===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></label>';
const chipBtn=(f,label,on,anc)=>'<button type="button" class="chip'+(on?' on':anc?' anc':'')+'" data-act="cat-folder" data-f="'+esc(f)+'"'+(on?' aria-pressed="true"':' aria-pressed="false"')+'>'+esc(label)+'</button>';
/* baris-baris chip per tingkat. admin: mulai dari tingkat teratas; customer: hanya sub-kategori (tingkat teratas ada di sisi kiri) */
function catRows(pub){
  const F=catNormF(),path=(F==='all'||F==='none')?[]:catPathArr(F).map(f=>f.id),has=id=>catCount(id,pub)>0,rows=[];
  for(let k=pub?1:0;k<=path.length;k++){
    const pid=k===0?'':path[k-1],kids=catKids(pid).filter(f=>!pub||has(f.id));
    if(k>0&&!kids.length)continue;
    let h='';
    if(k===0){
      h+=chipBtn('all','Semua ('+catCount('all',pub)+')',F==='all');
      kids.forEach(f=>{h+=chipBtn(f.id,f.name+' ('+catCount(f.id,pub)+')',F===f.id,path[0]===f.id);});
      if(catCount('none',pub))h+=chipBtn('none','Lainnya ('+catCount('none',pub)+')',F==='none');
    }else{
      h+=chipBtn(pid,'Semua '+catFolder(pid).name,F===pid);
      kids.forEach(f=>{h+=chipBtn(f.id,f.name+' ('+catCount(f.id,pub)+')',F===f.id,path[k]===f.id);});
    }
    rows.push('<div class="cat-chips'+(k?' sub':'')+'" role="group" aria-label="'+(k?'Sub-kategori '+esc(catFolder(pid).name):'Kategori')+'">'+h+'</div>');
  }
  return rows.join('');
}
const catChips=pub=>pub?catSide():catRows(false);
function catalogList(){
  const C=catData(),L=catFilter(C.items,false),ed=can('orders',2);
  if(!C.items.length)return empty('Katalog masih kosong','Buat kategori dulu lewat Kelola kategori, lalu tambahkan produk satu per satu atau impor dari daftar harga.',ed?'Tambah produk':'','cat-add');
  if(!L.length)return empty('Tidak ada produk yang cocok','Coba kategori atau kata kunci lain.','','');
  const pg=paged(L,'t');
  return '<div class="cat-grid">'+pg.rows.map(i=>{const f=catFolder(i.folderId),st=catSt(i);
    return '<article class="cat-card'+(ui.catSel[i.id]?' sel':'')+'"><label class="cat-pick" for="cs-'+i.id+'"><input id="cs-'+i.id+'" type="checkbox" data-catsel="'+i.id+'" '+(ui.catSel[i.id]?'checked':'')+' aria-label="Pilih '+esc(i.name)+'"></label><div class="cat-img">'+catThumb(i)+'</div><div class="cat-body"><div class="cat-name">'+esc(i.name)+'</div>'+(i.variant?'<div class="sub">'+esc(i.variant)+'</div>':'')+'<div class="cat-price num">'+kPrice(i)+'</div><div class="qa">'+pill(st[0],st[1])+(vList(i).length?pill(vList(i).length+' '+vWord(i),'sand'):'')+FLAGS.filter(f=>i[f[0]]).map(f=>pill(f[1],'ok')).join('')+'</div>'+(f?'<div class="sub cat-path">'+esc(catPath(f.id))+'</div>':'<div class="sub cat-path">Belum ada kategori</div>')+(ed?'<div class="qa"><button class="btn btn-ghost sm" data-act="cat-edit" data-id="'+i.id+'">Ubah</button><button class="btn btn-ghost sm" data-act="cat-stock" data-id="'+i.id+'">'+(i.stock?'Tandai habis':'Tersedia lagi')+'</button></div>':'')+'</div></article>';}).join('')+'</div>'+pager('t',pg);
}
function catBar(){
  const n=Object.keys(ui.catSel).filter(k=>ui.catSel[k]).length,ed=can('orders',2);
  if(!n)return '';
  const mv=ed?'<span class="movebox"><select id="cat-moveto" aria-label="Pindahkan ke kategori"><option value="">Pindahkan ke...</option><option value="__none"'+(ui.moveTo==='__none'?' selected':'')+'>Tanpa kategori</option>'+catTree().map(x=>'<option value="'+esc(x.f.id)+'"'+(ui.moveTo===x.f.id?' selected':'')+'>'+esc(catPath(x.f.id))+'</option>').join('')+'</select><button class="btn btn-soft sm" data-act="cat-move">Pindahkan</button></span>':'';
  const fl=ed?'<span class="movebox"><select id="cat-flagsel" aria-label="Label produk"><option value="">Label produk...</option>'+FLAGS.map(f=>'<option value="'+f[0]+':1"'+(ui.flagSel===f[0]+':1'?' selected':'')+'>Pasang label '+f[1]+'</option><option value="'+f[0]+':0"'+(ui.flagSel===f[0]+':0'?' selected':'')+'>Lepas label '+f[1]+'</option>').join('')+'</select><button class="btn btn-soft sm" data-act="cat-flag-apply">Terapkan</button></span>':'';
  return '<div class="cat-bar"><span><b>'+n+'</b> produk dipilih</span><span class="qa">'+mv+fl+'<button class="btn btn-ghost sm" data-act="cat-clear">Batal pilih</button>'+(ed?'<button class="btn btn-primary sm" data-act="cat-order">Buat order dari pilihan</button>':'')+'</span></div>';
}
function pageCatalog(){
  const ed=can('orders',2);
  const nr=(db.catReq||[]).filter(r=>r.status==='baru').length,rq='<button class="btn '+(nr?'btn-soft':'btn-ghost')+'" data-act="req-open">Pesanan masuk'+(nr?' <span class="badge-n">'+nr+'</span>':'')+'</button>';
  return pageHead('Order','Katalog produk',rq+(ed?'<button class="btn btn-ghost" data-act="cat-folders">Kelola kategori</button><button class="btn btn-ghost" data-act="cat-import">Impor daftar</button><button class="btn btn-ghost" data-act="cat-open">Lihat halaman customer</button><button class="btn btn-ghost" data-act="cat-copy">Salin link katalog</button><button class="btn btn-primary" data-act="cat-add">'+ic('plus',16)+' Tambah produk</button>':'<button class="btn btn-ghost" data-act="cat-copy">Salin link katalog</button>'))+
  (ui.catErr?'<div class="err" role="alert">'+esc(ui.catErr)+'</div>':'')+
  (can('settings',2)&&digits(db.settings.waOrder).length<8?'<div class="ro-banner">Nomor WhatsApp untuk katalog belum diisi, jadi tombol <b>Tanya harga reseller</b> dan <b>Pesan lewat WhatsApp</b> belum tampil di halaman customer. <button class="linkbtn" data-act="settings">Isi nomor di Pengaturan</button></div>':'')+
  (nr?'<div class="ro-banner">Ada <b>'+nr+'</b> pesanan baru dari katalog. <button class="linkbtn" data-act="req-open">Lihat pesanan masuk</button></div>':'')+
  (ed&&!catData().folders.length?'<div class="ro-banner">Belum ada kategori. <button class="linkbtn" data-act="cat-folders">Buat kategori pertama</button>, misalnya Tas, lalu isi sub-kategorinya (MUVA, Brand lain).</div>':'')+
  '<div id="catchips">'+catChips(false)+'</div><div class="filters"><label class="field grow" for="f-tq">Cari<input id="f-tq" type="search" data-bind="tQ" value="'+esc(ui.tQ)+'" placeholder="Nama, varian, deskripsi, atau kategori"></label>'+sortSel('f-tsort')+'</div><div id="catbar">'+catBar()+'</div><div id="list">'+catalogList()+'</div>';
}
const catOpts=(sel,none)=>(none?'<option value="">'+none+'</option>':'')+catTree().map(x=>'<option value="'+esc(x.f.id)+'"'+(x.f.id===sel?' selected':'')+'>'+esc(catPath(x.f.id))+'</option>').join('');
function varRow(r,old,ph){
  const img=ph==='DEL'?'':(ph||(old?vImg({id:r.itemId},old):''));
  return '<div class="vr" data-vid="'+esc(r.id)+'"><label class="vr-ph" for="vf-'+esc(r.id)+'" title="Pilih foto variasi"><span class="vr-img" id="vi-'+esc(r.id)+'">'+(img?'<img src="'+esc(img)+'" alt="Foto variasi">':ic('plus',18))+'</span></label><input id="vf-'+esc(r.id)+'" type="file" accept="image/*" hidden data-vfile="'+esc(r.id)+'">'+
  '<div class="vr-f"><label class="field" for="vn-'+esc(r.id)+'">Nama variasi<input id="vn-'+esc(r.id)+'" value="'+esc(r.name)+'" maxlength="60" placeholder="Contoh: M, 2 box, Coklat"></label>'+
  '<label class="field" for="vp-'+esc(r.id)+'">Harga (Rp)<input id="vp-'+esc(r.id)+'" type="text" inputmode="numeric" value="'+esc(r.price)+'" placeholder="Ikut produk"></label>'+
  '<label class="field" for="vs-'+esc(r.id)+'">Stok<select id="vs-'+esc(r.id)+'"><option value="1"'+(r.stock?' selected':'')+'>Tersedia</option><option value="0"'+(r.stock?'':' selected')+'>Habis</option></select></label></div>'+
  '<div class="vr-a"><button type="button" class="btn btn-ghost sm" data-act="var-photo-clear" data-v="'+esc(r.id)+'">Hapus foto</button><button type="button" class="btn btn-ghost sm" data-act="var-rm" data-v="'+esc(r.id)+'" aria-label="Hapus variasi '+esc(r.name)+'">'+ic('trash',16)+'</button></div></div>';
}
/* simpan isian form sementara supaya tidak hilang saat tampilan modal digambar ulang (ganti foto produk, dll) */
function catFormKeep(){
  const g=id=>{const e=document.getElementById(id);return e?e.value:'';},c=id=>{const e=document.getElementById(id);return !!(e&&e.checked);};
  ui.catForm.keep={name:g('ci-name'),variant:g('ci-var'),price:g('ci-price'),folder:g('ci-folder'),stock:g('ci-stock'),desc:g('ci-desc'),link:g('ci-link'),active:c('ci-active'),promo:c('ci-promo'),trend:c('ci-trend'),rec:c('ci-rec'),vlabel:g('ci-vlabel'),vrows:catVarRead(false).rows};
}
/* baca baris variasi dari form. strict=true memeriksa isian dan mengembalikan daftar pesan salah. */
function catVarRead(strict){
  const rows=[],errs=[];
  document.querySelectorAll('#vlist .vr').forEach(el=>{
    const id=el.dataset.vid,nm=(document.getElementById('vn-'+id).value||'').trim(),pr=(document.getElementById('vp-'+id).value||'').trim(),st=document.getElementById('vs-'+id).value==='1';
    rows.push({id,name:nm,price:pr,stock:st});
  });
  if(strict){
    const seen={};
    rows.forEach(r=>{
      if(!r.name)errs.push('Isi nama untuk setiap variasi, atau hapus baris yang kosong.');
      else{const k=r.name.toLowerCase();if(seen[k])errs.push('Nama variasi "'+r.name+'" dobel.');seen[k]=1;}
      if(r.price!==''){const n=num(r.price);if(!(n>=0&&n<=1e9))errs.push('Harga variasi "'+(r.name||'tanpa nama')+'" harus berupa angka Rupiah, atau kosongkan.');}
    });
    if(rows.length>40)errs.push('Maksimal 40 variasi per produk.');
  }
  return {rows,errs:errs.filter((x,k)=>errs.indexOf(x)===k)};
}
function modalCatItem(m){
  const i=m.id?catData().items.find(x=>x.id===m.id):null;if(m.id&&!i)return modalGone();
  const F0=catNormF(),K=ui.catForm.keep,dflt={name:'',variant:'',folderId:(F0!=='all'&&F0!=='none'?F0:''),price:'',desc:'',link:'',stock:true,active:true,promo:false,trend:false,rec:false,vlabel:''};
  const v=K?{name:K.name,variant:K.variant,folderId:K.folder,price:K.price,desc:K.desc,link:K.link,stock:K.stock!=='0',active:K.active,promo:K.promo,trend:K.trend,rec:K.rec,vlabel:K.vlabel}:Object.assign({},dflt,i||{});
  const rows=K?K.vrows:vList(i||{}).map(x=>({id:x.id,name:x.name,price:x.price==null?'':x.price,stock:x.stock}));
  const vph=ui.catForm.vph||{};
  const ph=ui.catForm.photo==='DEL'?'':(ui.catForm.photo||(i?catImg(i):''));
  return '<form id="catForm" class="modal" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1" novalidate autocomplete="off"><div class="mh"><div><div class="eyebrow">Katalog produk</div><h1 id="mt" class="mt">'+(i?'Ubah produk':'Tambah produk')+'</h1></div>'+closeBtn+'</div><div class="mb"><div id="catErr" class="err" role="alert" hidden></div>'+
  '<div class="pr-photo"><span class="pr-av cat-av">'+(ph?'<img src="'+esc(ph)+'" alt="Foto produk">':bow(30))+'</span><div><div class="qa"><label class="btn btn-soft sm" for="ci-photo" style="cursor:pointer">'+(ph?'Ganti foto':'Pilih foto')+'</label>'+(ph?'<button type="button" class="btn btn-ghost sm" data-act="cat-photo-clear">Hapus foto</button>':'')+'</div><input id="ci-photo" type="file" accept="image/*" hidden><p class="hint" style="margin-top:6px">Foto otomatis dikecilkan.</p></div></div>'+
  '<label class="field" for="ci-name">Nama produk<input id="ci-name" value="'+esc(v.name)+'" maxlength="120"></label>'+
  '<div class="row2"><label class="field" for="ci-var">Catatan varian (opsional)<input id="ci-var" value="'+esc(v.variant)+'" maxlength="120" placeholder="Contoh: warna hitam"></label><label class="field" for="ci-price">Harga (Rp)<input id="ci-price" type="text" inputmode="numeric" value="'+esc(v.price)+'"></label></div>'+
  '<div class="row2"><label class="field" for="ci-folder">Kategori<select id="ci-folder"><option value="">Tanpa kategori</option>'+catOpts(v.folderId)+'</select></label><label class="field" for="ci-stock">Ketersediaan<select id="ci-stock"><option value="1"'+(v.stock?' selected':'')+'>Tersedia</option><option value="0"'+(v.stock?'':' selected')+'>Habis</option></select></label></div>'+
  '<div class="vsec"><div class="fold-t">Variasi produk (opsional)</div><p class="hint">Untuk ukuran (S, M, L), isi per box (1 box, 2 box, 3 box), paket, atau rasa. Customer memilih variasinya saat memasukkan ke keranjang. Harga variasi boleh dikosongkan, artinya sama dengan harga produk di atas. Foto variasi juga opsional, misalnya foto tiap rasa.</p>'+
  '<label class="field" for="ci-vlabel">Jenis variasi<input id="ci-vlabel" value="'+esc(v.vlabel||'')+'" maxlength="30" placeholder="Contoh: Ukuran, Rasa, Paket"></label>'+
  '<div id="vlist">'+rows.map(r=>varRow(Object.assign({itemId:i?i.id:''},r),i?vList(i).find(x=>x.id===r.id):null,vph[r.id])).join('')+'</div>'+
  '<div class="vadd"><button type="button" class="btn btn-soft sm" data-act="var-add">'+ic('plus',16)+' Tambah variasi</button><div class="vbulk"><input id="ci-vbulk" aria-label="Tambah beberapa variasi sekaligus" placeholder="Atau ketik beberapa sekaligus: S, M, L, XL"><button type="button" class="btn btn-ghost sm" data-act="var-bulk">Tambahkan</button></div></div></div>'+
  '<div class="vsec"><div class="fold-t">Label di halaman customer</div><div class="lblrow">'+FLAGS.map(f=>'<label class="check" for="ci-'+f[0]+'"><input id="ci-'+f[0]+'" type="checkbox" '+(v[f[0]]?'checked':'')+'> '+f[1]+'</label>').join('')+'</div><p class="hint">Promo dan Trend tampil di bagian atas beranda katalog. Recommended tampil paling depan di kategorinya.</p></div>'+
  '<label class="field" for="ci-desc">Deskripsi (tampil di katalog)<textarea id="ci-desc" maxlength="1000">'+esc(v.desc||'')+'</textarea></label>'+
  '<label class="field" for="ci-link">Link toko asal (hanya terlihat admin)<input id="ci-link" value="'+esc(v.link||'')+'" placeholder="https://..."></label>'+
  '<label class="check" for="ci-active"><input id="ci-active" type="checkbox" '+(v.active?'checked':'')+'> Tampilkan di halaman katalog customer</label></div>'+
  '<div class="mf"><div class="grp">'+(i?'<button type="button" class="btn btn-ghost" data-act="cat-del" data-id="'+i.id+'">'+ic('trash',16)+' Hapus</button>':'')+'</div><div class="grp"><button type="button" class="btn btn-ghost" data-act="close-modal">Batal</button><button class="btn btn-primary" type="submit">Simpan</button></div></div></form>';
}
function saveCatItem(){
  const m=ui.modal,errs=[],name=$('#ci-name').value.trim(),pr=num($('#ci-price').value),link=$('#ci-link').value.trim();
  if(!name)errs.push('Isi nama produk.');
  if(!($('#ci-price').value.trim()!==''&&pr>=0&&pr<=1e9))errs.push('Harga harus berupa angka Rupiah.');
  if(link&&!/^https:\/\//i.test(link))errs.push('Link toko harus diawali https://');
  const vr=catVarRead(true);vr.errs.forEach(e=>errs.push(e));
  if(errs.length){showErr(errs,'#catErr');return;}
  const C=catData();let it=m.id?C.items.find(x=>x.id===m.id):null;
  if(!it){it={id:uid(),created:new Date().toISOString()};C.items.push(it);}
  const vph=ui.catForm.vph||{},oldV=vList(it),vphotos={},vdel=[];
  const vars=vr.rows.map(r=>{
    const o=oldV.find(x=>x.id===r.id)||{},v={id:r.id,name:r.name,price:r.price===''?null:Math.round(num(r.price)),stock:r.stock,pv:o.pv||0,photo:o.photo||''};
    if(vph[r.id]==='DEL'){if(v.pv||v.photo)vdel.push(r.id);v.photo='';v.pv=0;}
    else if(vph[r.id]){v.photo=vph[r.id];vphotos[r.id]=vph[r.id];}
    return v;
  });
  Object.assign(it,{name,variant:$('#ci-var').value.trim(),folderId:$('#ci-folder').value,price:Math.round(pr),desc:$('#ci-desc').value.trim(),link,stock:$('#ci-stock').value==='1',active:$('#ci-active').checked,promo:$('#ci-promo').checked,trend:$('#ci-trend').checked,rec:$('#ci-rec').checked,vlabel:vars.length?$('#ci-vlabel').value.trim():'',vars});
  const ph=ui.catForm.photo;let up=null,del=false;
  if(ph==='DEL'){it.photo='';it.pv=0;del=true;}else if(ph){it.photo=ph;up=ph;}
  catPush({a:'item-save',item:it,photo:up,photoDel:del,vphotos,vphotoDel:vdel});
  saveDB();ui.modal=null;ui.catForm={photo:null};toast('Produk disimpan');refresh();
}
/* ---------- kelola kategori (pohon) ---------- */
function modalCatFolders(){
  const T=catTree(),np=catParents(''),dp=ui.foParent!==undefined?ui.foParent:(ui.tF!=='all'&&ui.tF!=='none'?ui.tF:''),sel=np.some(f=>f.id===dp)?dp:'';
  const own=id=>catData().items.filter(i=>i.folderId===id).length;
  return '<form id="foldForm" class="modal" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1" novalidate autocomplete="off"><div class="mh"><div><div class="eyebrow">Katalog produk</div><h1 id="mt" class="mt">Kelola kategori</h1></div>'+closeBtn+'</div><div class="mb"><div id="foldErr" class="err" role="alert" hidden></div>'+
  '<p class="hint">Susun kategori seperti toko online. Contoh: <b>Tas › MUVA</b>, atau <b>Sepatu › Sepatu wanita › Heels</b>. Maksimal 3 tingkat. Nama dan susunannya kamu yang menentukan.</p>'+
  '<div class="fold-new"><div class="fold-t">Tambah kategori</div><div class="row2"><label class="field" for="fo-new">Nama kategori<input id="fo-new" maxlength="40" placeholder="Contoh: Tas"></label><label class="field" for="fo-new-parent">Letakkan di<select id="fo-new-parent"><option value="">Tingkat teratas</option>'+np.map(f=>'<option value="'+esc(f.id)+'"'+(f.id===sel?' selected':'')+'>'+esc(catPath(f.id))+'</option>').join('')+'</select></label></div><button class="btn btn-primary sm" type="submit">Tambah kategori</button></div>'+
  (T.length?'<div class="fold-t" style="margin:16px 0 8px">Kategori yang sudah ada</div>'+T.map(x=>{const f=x.f,n=own(f.id),all=catCount(f.id,false);
    return '<div class="fold-item" style="margin-left:'+Math.min(x.d,2)*14+'px"><div class="fold-top"><b>'+esc(catPath(f.id))+'</b><span class="sub">'+n+' produk'+(all>n?' · '+all+' dengan sub-kategori':'')+'</span></div><div class="fold-edit"><label class="field" for="fo-'+esc(f.id)+'">Nama<input id="fo-'+esc(f.id)+'" value="'+esc(f.name)+'" maxlength="40"></label><label class="field" for="fp-'+esc(f.id)+'">Letakkan di<select id="fp-'+esc(f.id)+'"><option value="">Tingkat teratas</option>'+catParents(f.id).map(p=>'<option value="'+esc(p.id)+'"'+(p.id===catPar(f)?' selected':'')+'>'+esc(catPath(p.id))+'</option>').join('')+'</select></label><div class="qa"><button type="button" class="btn btn-soft sm" data-act="cat-fsave" data-id="'+esc(f.id)+'">Simpan</button><button type="button" class="btn btn-ghost sm" data-act="cat-fdel" data-id="'+esc(f.id)+'" aria-label="Hapus kategori '+esc(f.name)+'">'+ic('trash',16)+'</button></div></div></div>';}).join(''):'<div class="empty" style="margin-top:14px"><h3>Belum ada kategori</h3><p class="muted">Mulai dengan kategori utama, misalnya Tas atau Sepatu. Setelah itu tambahkan sub-kategorinya di kolom Letakkan di.</p></div>')+
  '</div><div class="mf"><div class="grp"></div><div class="grp"><button type="button" class="btn btn-ghost" data-act="close-modal">Selesai</button></div></div></form>';
}
function saveFolder(id){
  const f=catFolder(id),el=document.getElementById('fo-'+id),pe=document.getElementById('fp-'+id);if(!f||!el||!pe)return;
  const n=el.value.trim(),p=pe.value;
  if(!n){showErr(['Nama kategori tidak boleh kosong.'],'#foldErr');return;}
  if(catKids(p).some(x=>x.id!==id&&x.name.toLowerCase()===n.toLowerCase())){showErr(['Di tempat itu sudah ada kategori dengan nama yang sama.'],'#foldErr');return;}
  if(p&&catParents(id).every(x=>x.id!==p)){showErr(['Kategori tidak bisa dipindah ke sana. Maksimal 3 tingkat dan tidak boleh masuk ke sub-kategorinya sendiri.'],'#foldErr');return;}
  f.name=n;f.parent=p;catPush({a:'folder-save',folder:f,pos:catData().folders.indexOf(f)+1});saveDB();toast('Kategori disimpan');refresh();
}
function addFolder(){
  const n=$('#fo-new').value.trim(),p=$('#fo-new-parent').value,C=catData();
  if(!n){showErr(['Isi nama kategori.'],'#foldErr');return;}
  if(catKids(p).some(f=>f.name.toLowerCase()===n.toLowerCase())){showErr(['Di tempat itu sudah ada kategori dengan nama yang sama.'],'#foldErr');return;}
  if(p&&catParents('').every(x=>x.id!==p)){showErr(['Kategori maksimal 3 tingkat.'],'#foldErr');return;}
  const f={id:uid(),name:n,parent:p};C.folders.push(f);ui.foParent=p;catPush({a:'folder-save',folder:f,pos:C.folders.length});saveDB();toast('Kategori "'+n+'" ditambahkan'+(p?' di '+catPath(p):''));refresh();const el=$('#fo-new');if(el)el.focus();
}
function foldSubmit(){
  const a=document.activeElement;
  if(a&&a.id&&/^(fo|fp)-/.test(a.id)&&a.id!=='fo-new'&&a.id!=='fo-new-parent'){saveFolder(a.id.slice(3));return;}
  addFolder();
}
/* ---------- impor daftar harga ---------- */
function impNum(v){
  const s=String(v==null?'':v).replace(/[^\d.,]/g,'');if(!/\d/.test(s))return NaN;
  if(/^\d{1,3}([.,]\d{3})+$/.test(s))return +s.replace(/[.,]/g,'');
  const c=s.lastIndexOf(','),d=s.lastIndexOf('.');
  if(c>=0&&d>=0){const k=Math.max(c,d);return +(s.slice(0,k).replace(/[.,]/g,'')+'.'+s.slice(k+1));}
  return +s.replace(',','.');
}
const IMP_P=/^\s*(?:[¥￥]|rmb|cny|rp\.?)?\s*(\d[\d.,]*)\s*(?:元|rmb|cny|yuan|¥)?\s*$/i;
function impParse(text){
  const rows=[],bad=[];
  String(text||'').split(/\r?\n/).forEach((raw,ln)=>{
    const s=raw.trim();if(!s)return;
    let name='',variant='',y=NaN;
    const sep=s.indexOf('|')>=0?'|':s.indexOf('\t')>=0?'\t':s.indexOf(';')>=0?';':'';
    if(sep){
      const parts=s.split(sep).map(x=>x.trim());name=parts[0];
      const rest=parts.slice(1).filter(x=>x!==''),pi=rest.findIndex(x=>IMP_P.test(x));
      if(pi>=0){y=impNum(IMP_P.exec(rest[pi])[1]);variant=rest.filter((x,k)=>k!==pi).join(' ');}
    }else{
      const m=/^(.*?)(?:[\s,:\-–—]+(?:rp\.?|rmb|cny)\s*|[\s,:\-–—]*[¥￥]\s*|[\s,:\-–—]*)(\d[\d.,]*)\s*(?:元|rmb|cny|yuan)?\s*$/i.exec(s);
      if(m){name=m[1].trim();y=impNum(m[2]);}
    }
    name=name.slice(0,120);variant=variant.slice(0,120);
    if(name&&isFinite(y)&&y>0&&y<=1e9)rows.push({name,variant,y});else bad.push({n:ln+1,t:s});
  });
  return{rows,bad};
}
function impCfg(){const s=ui.imp;return{mode:s.mode==='yuan'?'yuan':'rp',kurs:impNum(s.kurs),add:String(s.add).trim()===''?0:impNum(s.add),step:+s.step||1};}
function impCalc(y,c){if(c.mode!=='yuan')return Math.round(y);const raw=Math.round(y*c.kurs+c.add);return c.step>1?Math.ceil(raw/c.step)*c.step:raw;}
function impPlan(){
  const s=ui.imp,c=impCfg(),P=impParse(s.text),ex=catData().items,seen={},items=[],dup=[];
  if(c.mode==='yuan'){P.rows=P.rows.filter(r=>{if(r.y<=1000000)return true;P.bad.push({n:0,t:r.name+' ('+r.y+' terlalu besar untuk yuan)'});return false;});}
  P.rows.forEach(r=>{const key=(r.name+'|'+r.variant).toLowerCase(),isDup=seen[key]||ex.some(i=>(i.folderId||'')===s.folder&&(i.name+'|'+(i.variant||'')).toLowerCase()===key);seen[key]=1;(isDup?dup:items).push(Object.assign({},r,{price:impCalc(r.y,c)}));});
  return{c,items,dup,bad:P.bad};
}
function impPrevHtml(){
  const s=ui.imp;if(!s.text.trim())return '<p class="hint">Tempel daftar di kolom atas. Pratinjau harga muncul di sini sebelum kamu mengimpor.</p>';
  const c=impCfg(),yu=c.mode==='yuan';if(yu&&!(c.kurs>0))return '<div class="err">Isi kurs yuan dengan angka lebih dari 0.</div>';
  if(yu&&!(c.add>=0))return '<div class="err">Isi tambahan dengan angka Rupiah, atau kosongkan.</div>';
  const p=impPlan(),low=yu?[]:p.items.filter(r=>r.price<1000);
  let h='<div class="qa" style="margin-bottom:8px">'+pill(p.items.length+' produk siap diimpor','ok')+(p.dup.length?pill(p.dup.length+' dilewati (sudah ada)','sand'):'')+(p.bad.length?pill(p.bad.length+' baris tidak terbaca','warn'):'')+(low.length?pill(low.length+' harga di bawah Rp 1.000','warn'):'')+'</div>'+(low.length?'<p class="hint" style="color:var(--warn)">Ada harga di bawah Rp 1.000. Pastikan angkanya sudah Rupiah, bukan yuan. Kalau daftarnya berisi yuan, ganti pilihan Harga di daftar.</p>':'');
  if(p.items.length)h+='<div class="imp-t"><table><thead><tr><th>Produk</th><th>Varian</th>'+(yu?'<th class="r">Yuan</th>':'')+'<th class="r">Harga jual</th></tr></thead><tbody>'+p.items.slice(0,40).map(r=>'<tr><td>'+esc(r.name)+'</td><td>'+esc(r.variant||'-')+'</td>'+(yu?'<td class="r num">¥'+esc(String(r.y))+'</td>':'')+'<td class="r num"><b>'+fmtRp(r.price)+'</b></td></tr>').join('')+'</tbody></table></div>'+(p.items.length>40?'<p class="hint">Menampilkan 40 pertama. Semua '+p.items.length+' produk ikut diimpor.</p>':'');
  if(p.bad.length)h+='<div class="imp-bad"><b>Baris yang tidak terbaca:</b><ul>'+p.bad.slice(0,6).map(b=>'<li>Baris '+b.n+': '+esc(b.t.slice(0,80))+'</li>').join('')+'</ul><span class="hint">Tulis dengan format: nama | harga | varian</span></div>';
  return h;
}
function modalCatImport(){
  if(!ui.imp){const F0=catNormF();ui.imp={mode:'rp',text:'',kurs:'2900',add:'600000',step:'10000',folder:(F0!=='all'&&F0!=='none'?F0:''),active:true};}
  const s=ui.imp,T=catTree(),head='<div class="mh"><div><div class="eyebrow">Katalog produk</div><h1 id="mt" class="mt">Impor daftar harga</h1></div>'+closeBtn+'</div>';
  if(!T.length)return '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1">'+head+'<div class="mb"><div class="empty"><h3>Buat kategori dulu</h3><p class="muted">Produk yang diimpor masuk ke satu kategori. Buat kategorinya dulu, misalnya Tas › MUVA, lalu kembali ke sini.</p><button class="btn btn-soft" data-act="cat-folders">Kelola kategori</button></div></div></div>';
  return '<form id="impForm" class="modal wide" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1" novalidate autocomplete="off">'+head+'<div class="mb"><div id="impErr" class="err" role="alert" hidden></div>'+
  '<p class="hint">Tempel daftar produk, satu produk per baris, dengan format <b>nama | harga | varian</b> (varian boleh kosong). Harga yang kamu tulis langsung dipakai sebagai harga jual di katalog.</p>'+
  '<label class="field" for="im-mode">Harga di daftar<select id="im-mode"><option value="rp"'+(s.mode!=='yuan'?' selected':'')+'>Rupiah, harga sudah jadi (disarankan)</option><option value="yuan"'+(s.mode==='yuan'?' selected':'')+'>Yuan, dihitung otomatis ke Rupiah</option></select></label>'+
  '<label class="field" for="im-text">Daftar produk<textarea id="im-text" rows="8" placeholder="'+(s.mode==='yuan'?'Mini Towntown Bag | 399 | Cokelat&#10;Boston Towntown Bag | 459 | Hitam&#10;Underarm Bag | 329':'Mini Towntown Bag | 1760000 | Cokelat&#10;Boston Towntown Bag | Rp 1.940.000 | Hitam&#10;Underarm Bag | 1.560.000')+'">'+esc(s.text)+'</textarea></label>'+
  (s.mode==='yuan'?'<p class="hint">Harga jual = <b>yuan × kurs + tambahan</b>, lalu dibulatkan ke atas.</p><div class="row2"><label class="field" for="im-kurs">Kurs (Rp per ¥1)<input id="im-kurs" inputmode="decimal" value="'+esc(s.kurs)+'"></label><label class="field" for="im-add">Tambahan per produk (Rp)<input id="im-add" inputmode="numeric" value="'+esc(s.add)+'"></label></div>'+
  '<div class="row2"><label class="field" for="im-step">Pembulatan harga<select id="im-step">'+[['10000','Naik ke kelipatan Rp 10.000'],['5000','Naik ke kelipatan Rp 5.000'],['1000','Naik ke kelipatan Rp 1.000'],['50000','Naik ke kelipatan Rp 50.000'],['100000','Naik ke kelipatan Rp 100.000'],['1','Tanpa pembulatan']].map(o=>'<option value="'+o[0]+'"'+(String(s.step)===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></label></div>':'')+
  '<label class="field" for="im-folder">Masuk ke kategori<select id="im-folder"><option value="">Pilih kategori...</option>'+catOpts(s.folder)+'</select></label>'+
  '<label class="check" for="im-active"><input id="im-active" type="checkbox" '+(s.active?'checked':'')+'> Langsung tampil di halaman customer (foto bisa ditambahkan nanti lewat Ubah)</label>'+
  '<div id="im-prev" class="imp-prev">'+impPrevHtml()+'</div></div>'+
  '<div class="mf"><div class="grp"></div><div class="grp"><button type="button" class="btn btn-ghost" data-act="close-modal">Batal</button><button class="btn btn-primary" type="submit">Impor produk</button></div></div></form>';
}
function runImport(){
  const s=ui.imp,errs=[],c=impCfg();
  if(!catFolder(s.folder))errs.push('Pilih kategori tujuan.');
  if(c.mode==='yuan'&&!(c.kurs>0))errs.push('Isi kurs yuan dengan angka lebih dari 0.');
  if(c.mode==='yuan'&&!(c.add>=0))errs.push('Isi tambahan dengan angka Rupiah, atau kosongkan.');
  const p=errs.length?null:impPlan();
  if(p&&!p.items.length)errs.push(p.dup.length&&!p.bad.length?'Semua produk di daftar sudah ada di kategori ini.':'Belum ada baris yang bisa dibaca. Tulis satu produk per baris: nama | harga | varian.');
  if(errs.length){showErr(errs,'#impErr');return;}
  const base=Date.now(),C=catData(),made=p.items.map((r,k)=>({id:uid()+k,created:new Date(base+k).toISOString(),name:r.name,variant:r.variant,folderId:s.folder,price:r.price,desc:'',link:'',stock:true,active:!!s.active}));
  made.forEach(it=>C.items.push(it));
  catPush({a:'items-save',items:made});
  ui.imp=null;ui.modal=null;ui.tF=s.folder;ui.tQ='';ui.tPage=1;saveDB();
  toast(made.length+' produk diimpor ke '+catPath(s.folder)+(p.dup.length?'. '+p.dup.length+' dilewati karena sudah ada.':''));refresh();
}
/* ---------- halaman customer (gaya marketplace) ---------- */
function cartItems(){
  const out=[];
  Object.keys(ui.cart).forEach(key=>{
    const p=key.split('~'),i=catData().items.find(x=>x.id===p[0]),q=ui.cart[key];
    if(!i||!i.active||!i.stock||!(q>0))return;
    let v=null;
    if(vList(i).length){v=vList(i).find(y=>y.id===p[1]);if(!v||!v.stock)return;}else if(p[1])return;
    out.push({key,i,v,q,price:vPrice(i,v),label:vLabel(i,v)});
  });
  return out;
}
function cartText(){
  const L=cartItems();let t=0;
  const lines=L.map((x,n)=>{const sub=x.price*x.q;t+=sub;return (n+1)+'. '+x.i.name+(x.label?' ('+x.label+')':'')+' x'+x.q+' = '+fmtRp(sub);});
  return 'Halo bawain_pls, aku mau pesan dari katalog:\n'+lines.join('\n')+'\nTotal produk: '+fmtRp(t)+'\n\nNama:\nAlamat pengiriman:';
}
const KAT_NOTE='Harga produk sudah termasuk fee dan pajak (all in) hingga tiba di Indonesia. Mohon konfirmasi kembali kepada admin melalui WhatsApp sebelum melakukan pembayaran.';
function ctlHtml(key,name,stock,big){
  const q=ui.cart[key]||0,sz=big?'':' sm',k=esc(key),n=esc(name);
  if(!stock)return '<button type="button" class="btn btn-ghost'+sz+' pc-add" disabled>Habis</button>';
  return q?'<div class="cat-qty"><button type="button" class="btn btn-ghost'+sz+'" data-act="cart-dec" data-id="'+k+'" aria-label="Kurangi '+n+'">−</button><b class="num" aria-live="polite">'+q+'</b><button type="button" class="btn btn-soft'+sz+'" data-act="cart-inc" data-id="'+k+'" aria-label="Tambah '+n+'">+</button></div>'
    :'<button type="button" class="btn btn-soft'+sz+' pc-add" data-act="cart-inc" data-id="'+k+'" aria-label="Masukkan '+n+' ke keranjang">'+ic('plus',16)+' Keranjang</button>';
}
const catCtl=(i,big)=>ctlHtml(i.id,i.name,iStock(i),big);
const varCtl=(i,v)=>ctlHtml(i.id+'~'+v.id,i.name+' '+v.name,!!(i.stock&&v.stock),false);
function katCard(i,showPath){
  const f=catFolder(i.folderId),idq=esc(i.id),st=iStock(i),nv=vList(i).length;
  return '<article class="pc'+(st?'':' sold')+'"><button type="button" class="pc-img" data-act="prod-open" data-id="'+idq+'" aria-label="Lihat '+esc(i.name)+'">'+catThumb(i)+tagsHtml(i)+(st?'':'<span class="pc-sold">Habis</span>')+'</button><div class="pc-body"><button type="button" class="pc-name" data-act="prod-open" data-id="'+idq+'">'+esc(i.name)+'</button>'+(i.variant&&!nv?'<div class="pc-var">'+esc(i.variant)+'</div>':'')+(nv?'<div class="pc-var">'+nv+' '+esc(vWord(i))+'</div>':'')+(showPath&&f?'<div class="pc-path">'+esc(catPath(f.id))+'</div>':'')+'<div class="pc-price num">'+kPrice(i)+'</div>'+
    (nv?'<div class="pc-ctl">'+(st?'<button type="button" class="btn btn-soft sm pc-add" data-act="prod-open" data-id="'+idq+'">Pilih '+esc(vWord(i))+'</button>':'<button type="button" class="btn btn-ghost sm pc-add" disabled>Habis</button>')+'</div>':'<div class="pc-ctl" data-ctl="'+idq+'">'+catCtl(i)+'</div>')+'</div></article>';
}
const byNew=(a,b)=>(a.created||'')<(b.created||'')?1:(a.created||'')>(b.created||'')?-1:0;
/* go: id kategori, atau "flag:promo" untuk melihat semua produk berlabel. keep: pakai urutan L apa adanya */
function katSec(key,title,L,go,keep){
  let top=keep?L.slice(0,10):catSortBy(L.slice(),'grp',true);
  if(!keep)top=top.filter(i=>i.rec).concat(top.filter(i=>!i.rec));
  top=top.slice(0,10);
  const all=go?(go.indexOf('flag:')===0?'<button type="button" class="linkbtn" data-act="cat-flag" data-k="'+esc(go.slice(5))+'">Lihat semua ('+L.length+') ›</button>':'<button type="button" class="linkbtn" data-act="cat-folder" data-f="'+esc(go)+'">Lihat semua ('+L.length+') ›</button>'):'';
  return '<section class="mk-sec"><div class="mk-sh"><h2>'+esc(title)+'</h2>'+all+'</div><div class="pc-rowwrap"><button type="button" class="row-nav prev" data-act="row-go" data-r="'+esc(key)+'" data-d="-1" aria-label="Geser ke kiri">‹</button><div class="pc-row" id="row-'+esc(key)+'" tabindex="0" role="list" aria-label="'+esc(title)+'">'+top.map(i=>katCard(i,false)).join('')+'</div><button type="button" class="row-nav next" data-act="row-go" data-r="'+esc(key)+'" data-d="1" aria-label="Geser ke kanan">›</button></div></section>';
}
/* ajakan untuk reseller: teks + tombol WhatsApp langsung menanyakan harga reseller */
function resellerBox(compact){
  const wa=db.settings.waOrder,ok=digits(wa).length>=8;
  return '<section class="mk-reseller'+(compact?' sm':'')+'" aria-label="Harga reseller"><div class="rs-t"><b>Special Price for reseller</b><span>Contact admin via WhatsApp</span></div>'+(ok?'<a class="btn btn-primary" href="'+esc(waLink(wa,RESELLER_MSG))+'" target="_blank" rel="noopener">'+ic('chat',16)+' Tanya harga reseller</a>':'')+'</section>';
}
function quickChips(){
  const act=catData().items.filter(i=>i.active),fl=ui.tFlag,c=FLAGS.filter(f=>act.some(i=>i[f[0]]));
  if(!c.length)return '';
  return '<div class="mk-quick" role="group" aria-label="Pilihan cepat">'+c.map(f=>'<button type="button" class="chip'+(fl===f[0]?' on':'')+'" data-act="cat-flag" data-k="'+f[0]+'" aria-pressed="'+(fl===f[0]?'true':'false')+'">'+f[1]+' ('+act.filter(i=>i[f[0]]).length+')</button>').join('')+'</div>';
}
function katHome(act){
  let h=resellerBox(false)+quickChips();
  const ok=act.filter(iStock);
  [['promo','Promo'],['trend','Sedang trend']].forEach(f=>{const L=ok.filter(i=>i[f[0]]).sort(byNew);if(L.length)h+=katSec(f[0],f[1],L,'flag:'+f[0],true);});
  h+='<div class="mk-how"><div><i>1</i><b>Pilih produk</b><span>Cari lewat kategori di kiri atau kolom pencarian.</span></div><div><i>2</i><b>Masukkan keranjang</b><span>Pilih variasi bila ada, lalu tekan Keranjang.</span></div><div><i>3</i><b>Kirim pesanan</b><span>Admin mengonfirmasi pesanan melalui WhatsApp sebelum pembayaran.</span></div></div>';
  if(act.length>8){const nw=ok.slice().sort(byNew).slice(0,10);if(nw.length)h+=katSec('baru','Baru ditambahkan',nw,'',true);}
  catKids('').forEach(f=>{const ids=catIds(f.id),L=act.filter(i=>ids.indexOf(i.folderId)>=0);if(L.length)h+=katSec('k-'+f.id,f.name,L,f.id);});
  const un=act.filter(i=>!catFolder(i.folderId));if(un.length)h+=katSec('lain','Lainnya',un,'none');
  return h;
}
function katView(){
  const q=(ui.tQ||'').trim(),F=catNormF(),L=catFilter(catData().items,true);let h='';
  if(q)h+='<div class="mk-bc"><span>Hasil pencarian untuk “<b>'+esc(q)+'</b>”</span><button type="button" class="linkbtn" data-act="cat-folder" data-f="all">Hapus pencarian</button></div>';
  else if(ui.tFlag)h+=quickChips()+'<div class="mk-bc"><button type="button" data-act="cat-folder" data-f="all">Semua produk</button><span aria-hidden="true">›</span><b>'+esc(FSEC[ui.tFlag])+'</b></div>';
  else{
    const arr=catPathArr(F);
    h+='<div class="mk-bc"><button type="button" data-act="cat-folder" data-f="all">Semua produk</button>'+(F==='none'?'<span aria-hidden="true">›</span><b>Lainnya</b>':arr.map((f,k)=>'<span aria-hidden="true">›</span>'+(k===arr.length-1?'<b>'+esc(f.name)+'</b>':'<button type="button" data-act="cat-folder" data-f="'+esc(f.id)+'">'+esc(f.name)+'</button>')).join(''))+'</div>'+catRows(true);
  }
  if(!L.length)return h+empty('Belum ada produk di sini','Coba kategori lain atau kata kunci lain.','Lihat semua produk','cat-folder','data-f="all"');
  if(!q&&!ui.tFlag&&F!=='all'&&F!=='none'){const ids=catIds(F),R=catData().items.filter(i=>i.active&&i.rec&&iStock(i)&&ids.indexOf(i.folderId)>=0).sort(byNew);if(R.length&&R.length<L.length)h+=katSec('rec-'+F,'Recommended di '+catFolder(F).name,R,'',true);}
  h+='<div class="mk-tools"><span class="muted"><b>'+L.length+'</b> produk</span>'+sortSel('f-tsort')+'</div>';
  const pg=paged(L,'t'),grouped=!q&&(ui.tSort||'grp')==='grp'&&F!=='none'&&L.some(i=>i.folderId!==L[0].folderId);
  if(!grouped)return h+'<div class="pc-grid">'+pg.rows.map(i=>katCard(i,!!q)).join('')+'</div>'+pager('t',pg);
  const base=catDepth(F),groups=[];
  pg.rows.forEach(i=>{const g=groups[groups.length-1];if(g&&g.id===i.folderId)g.rows.push(i);else groups.push({id:i.folderId,rows:[i]});});
  h+=groups.map(g=>{const rel=catPathArr(g.id).slice(base).map(f=>f.name).join(' › ');return '<section class="mk-grp"><h3>'+esc(rel||(catFolder(g.id)?catFolder(g.id).name+' lainnya':'Lainnya'))+'</h3><div class="pc-grid">'+g.rows.map(i=>katCard(i,false)).join('')+'</div></section>';}).join('');
  return h+pager('t',pg);
}
function katalogList(){
  const act=catData().items.filter(i=>i.active),wa=db.settings.waOrder;
  if(!act.length&&ui.pubErr)return empty('Katalog belum bisa dimuat','Koneksi bermasalah atau katalog sedang diperbarui. Coba muat ulang halaman ini beberapa saat lagi.','Muat ulang','pub-reload');
  if(!act.length)return empty('Katalog segera hadir','Produk sedang kami siapkan. Silakan cek lagi nanti'+(digits(wa).length>=8?' atau tanya langsung lewat WhatsApp.':'.'),'','');
  catNormF();
  return (ui.tF==='all'&&!(ui.tQ||'').trim()&&!ui.tFlag)?katHome(act):katView()+resellerBox(true);
}
function catSide(){
  const act=catData().items.filter(i=>i.active);
  if(!act.length)return '';
  const F=catNormF(),q=(ui.tQ||'').trim(),fl=ui.tFlag,path=(F==='all'||F==='none')?[]:catPathArr(F).map(f=>f.id);
  const on=id=>!q&&!fl&&(id==='all'?F==='all':id==='none'?F==='none':path[0]===id);
  const b=(id,label,n)=>'<button type="button" class="mk-cat'+(on(id)?' on':'')+'" data-act="cat-folder" data-f="'+esc(id)+'"'+(on(id)?' aria-current="true"':'')+'><span>'+esc(label)+'</span><small>'+n+'</small></button>';
  let h=b('all','Semua produk',catCount('all',true));
  catKids('').forEach(f=>{const n=catCount(f.id,true);if(n)h+=b(f.id,f.name,n);});
  if(catCount('none',true))h+=b('none','Lainnya',catCount('none',true));
  return '<nav class="mk-side" aria-label="Kategori produk">'+h+'</nav>';
}
function catCartCount(){const n=cartItems().reduce((s,x)=>s+x.q,0);return ic('cart',22)+(n?'<span class="badge-n">'+n+'</span>':'');}
function cartBar(){
  const L=cartItems();if(!L.length)return '';
  const n=L.reduce((s,x)=>s+x.q,0),t=L.reduce((s,x)=>s+x.q*x.price,0);
  return '<div class="cart-bar"><div><b>'+n+' produk</b> · <span class="num">'+fmtRp(t)+'</span><div class="sub">Sudah termasuk fee dan pajak (all in).</div></div><button type="button" class="btn btn-primary" data-act="cart-open">'+ic('cart',16)+' Lihat keranjang</button></div>';
}
function pageKatalog(){
  const back=ui.fromAdmin?'<div class="ro-banner">Pratinjau halaman customer. <button class="linkbtn" data-act="back-admin-cat">Kembali ke aplikasi</button></div>':'';
  return back+'<div class="mk"><header class="mk-top"><div class="mk-brand"><span class="brand-mark">'+logoImg(44)+'</span><div><b>Katalog @bawainpls</b><small>Jastip China</small></div></div><div class="mk-search"><label class="sr" for="f-tq">Cari produk</label>'+ic('search',18)+'<input id="f-tq" type="search" data-bind="tQ" value="'+esc(ui.tQ)+'" placeholder="Cari produk, misalnya tas atau sepatu" autocomplete="off"></div><button type="button" class="mk-cartbtn" data-act="cart-open" aria-label="Buka keranjang"><span id="cartcount">'+catCartCount()+'</span></button></header>'+
  '<div class="mk-wrap'+(catData().items.some(i=>i.active)?'':' solo')+'"><div id="catchips">'+catSide()+'</div><main class="mk-main"><div id="list">'+katalogList()+'</div></main></div></div><div id="cartbar">'+cartBar()+'</div>';
}
function catRefresh(){
  const c=$('#catchips');if(c)c.innerHTML=catChips(ui.page==='katalog');
  const b=$('#catbar');if(b)b.innerHTML=catBar();
  const cb=$('#cartbar');if(cb)cb.innerHTML=cartBar();
  const cc=$('#cartcount');if(cc)cc.innerHTML=catCartCount();
  refreshList();
}
/* tombol keranjang diperbarui di tempat supaya baris produk tidak melompat ke awal */
function catCartRefresh(key,act){
  const p=key.split('~'),it=catData().items.find(x=>x.id===p[0]),v=it&&p[1]?vList(it).find(y=>y.id===p[1]):null;
  if(it)document.querySelectorAll('[data-ctl="'+key+'"]').forEach(el=>{el.innerHTML=v?varCtl(it,v):catCtl(it,el.classList.contains('pd-ctl'));});
  const cb=$('#cartbar');if(cb)cb.innerHTML=cartBar();
  const cc=$('#cartcount');if(cc)cc.innerHTML=catCartCount();
  if(ui.modal&&ui.modal.type==='catcart')renderModal();
  const root=ui.modal?'#modalRoot ':'';
  const b=document.querySelector(root+'[data-act="'+act+'"][data-id="'+key+'"]')||document.querySelector(root+'[data-act="cart-inc"][data-id="'+key+'"]');
  if(b)b.focus({preventScroll:true});
}
function cartAct(act,key){
  const p=key.split('~'),it=catData().items.find(x=>x.id===p[0]);if(!it)return;
  if(act==='cart-inc'){
    if(!it.stock||!it.active)return;
    if(vList(it).length){const v=vList(it).find(y=>y.id===p[1]);if(!v||!v.stock)return;}else if(p[1])return;
    ui.cart[key]=Math.min(99,(ui.cart[key]||0)+1);
  }
  else if(act==='cart-dec'){ui.cart[key]=Math.max(0,(ui.cart[key]||0)-1);if(!ui.cart[key])delete ui.cart[key];}
  else delete ui.cart[key];
  catCartRefresh(key,act);
}
function modalCatProd(m){
  const i=catData().items.find(x=>x.id===m.id);if(!i)return modalGone();
  const f=catFolder(i.folderId),vs=vList(i),sel=vs.find(v=>v.id===ui.pdv),img=(sel&&vImg(i,sel))||catImg(i);
  const rows=vs.length?'<div class="vpick"><div class="vpick-t">Pilih '+esc(vWord(i))+'</div>'+vs.map(v=>{const ok=i.stock&&v.stock;
    return '<div class="vrow'+(ok?'':' sold')+(ui.pdv===v.id?' on':'')+'"><button type="button" class="vthumb" data-act="var-view" data-id="'+esc(i.id)+'" data-v="'+esc(v.id)+'" aria-label="Lihat foto '+esc(v.name)+'">'+imgTag(vImg(i,v),'',20)+'</button><div class="vinfo"><b>'+esc(v.name)+'</b><span class="num">'+fmtRp(vPrice(i,v))+'</span></div><div class="pc-ctl vr-ctl" data-ctl="'+esc(i.id+'~'+v.id)+'">'+varCtl(i,v)+'</div></div>';}).join('')+'</div>':'';
  return '<div class="modal wide" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1"><div class="mh"><div><div class="eyebrow">'+(f?esc(catPath(f.id)):'Produk')+'</div><h1 id="mt" class="mt">'+esc(i.name)+'</h1></div>'+closeBtn+'</div><div class="mb"><div class="pd"><div class="pd-img" id="pd-img">'+imgTag(img,i.name)+'</div><div class="pd-info">'+tagsHtml(i).replace('pc-tags','pd-tags')+(i.variant?'<div class="pd-var">'+esc(i.variant)+'</div>':'')+'<div class="pd-price num">'+kPrice(i)+'</div>'+(i.desc?'<p class="pd-desc">'+esc(i.desc)+'</p>':'')+(iStock(i)?'':'<div class="qa">'+pill('Habis','warn')+'</div>')+
    (vs.length?rows:'<div class="pc-ctl pd-ctl" data-ctl="'+esc(i.id)+'">'+catCtl(i,true)+'</div>')+'<p class="hint">'+KAT_NOTE+'</p></div></div></div>'+(vs.length?'<div class="mf"><div class="grp"></div><div class="grp"><button type="button" class="btn btn-primary" data-act="close-modal">Selesai</button></div></div>':'')+'</div>';
}
function modalCatCart(){
  const L=cartItems(),t=L.reduce((s,x)=>s+x.q*x.price,0),wa=db.settings.waOrder;
  return '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1"><div class="mh"><div><div class="eyebrow">Keranjang</div><h1 id="mt" class="mt">Keranjang belanja</h1></div>'+closeBtn+'</div><div class="mb">'+
  (L.length?L.map(x=>'<div class="cl"><div class="cl-img">'+imgTag((x.v&&vImg(x.i,x.v))||catImg(x.i),x.i.name)+'</div><div class="cl-info"><div class="cl-name">'+esc(x.i.name)+'</div>'+(x.label?'<div class="sub">'+esc(x.label)+'</div>':'')+'<div class="num sub">'+fmtRp(x.price)+'</div><button type="button" class="linkbtn" data-act="cart-rm" data-id="'+esc(x.key)+'">Hapus</button></div><div class="cl-ctl"><div class="cat-qty"><button type="button" class="btn btn-ghost sm" data-act="cart-dec" data-id="'+esc(x.key)+'" aria-label="Kurangi '+esc(x.i.name+' '+x.label)+'">−</button><b class="num">'+x.q+'</b><button type="button" class="btn btn-soft sm" data-act="cart-inc" data-id="'+esc(x.key)+'" aria-label="Tambah '+esc(x.i.name+' '+x.label)+'">+</button></div><b class="num">'+fmtRp(x.q*x.price)+'</b></div></div>').join('')+'<div class="rowline cl-total"><b>Total produk</b><b class="num">'+fmtRp(t)+'</b></div><p class="hint">'+KAT_NOTE+'</p>':empty('Keranjang masih kosong','Pilih produk yang kamu mau, lalu tekan Keranjang.','',''))+'</div>'+
  '<div class="mf"><div class="grp"><button type="button" class="btn btn-ghost" data-act="close-modal">Lanjut belanja</button></div><div class="grp">'+(L.length?(digits(wa).length>=8?'<a class="btn btn-ghost" href="'+esc(waLink(wa,cartText()))+'" target="_blank" rel="noopener">Pesan lewat WhatsApp</a>':'')+'<button type="button" class="btn btn-primary" data-act="cart-send">Kirim pesanan</button>':'')+'</div></div></div>';
}
function catResize(file,max){
  return new Promise((res,rej)=>{
    if(!/^image\//.test(file.type)){rej(new Error('Pilih file gambar.'));return;}
    const fr=new FileReader();fr.onerror=()=>rej(new Error('Foto tidak bisa dibaca.'));
    fr.onload=()=>{const im=new Image();im.onerror=()=>rej(new Error('File ini bukan gambar yang valid.'));im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),w=Math.round(im.width*k),h=Math.round(im.height*k),cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);res(cv.toDataURL('image/jpeg',0.8));};im.src=fr.result;};
    fr.readAsDataURL(file);
  });
}
/* ---------- pesanan masuk dari katalog ---------- */
const REQST={baru:['Baru','warn'],diproses:['Sudah jadi order','ok'],ditolak:['Ditolak','sand']};
async function catSubmit(p){
  try{const x=await apiJson('/api/katalog-pesan',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:p.name,wa:p.wa,address:p.address,note:p.note,items:p.items})});
    if(!x.r.ok)return{ok:false,error:x.j.error||'Pesanan belum terkirim. Coba lagi.'};return{ok:true};}
  catch(e){return{ok:false,error:'Koneksi bermasalah. Coba lagi.'};}
}
function modalCatSend(m){
  const L=cartItems(),t=L.reduce((s,x)=>s+x.q*x.price,0),f=ui.sendForm||{};
  return '<form id="sendForm" class="modal" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1" novalidate autocomplete="on"><div class="mh"><div><div class="eyebrow">Keranjang</div><h1 id="mt" class="mt">Kirim pesanan</h1></div>'+closeBtn+'</div><div class="mb"><div id="sendErr" class="err" role="alert" hidden></div>'+
  '<div class="card pad" style="margin-bottom:12px">'+L.map(x=>'<div class="rowline"><span>'+esc(x.i.name)+(x.label?' ('+esc(x.label)+')':'')+' × '+x.q+'</span><span class="num">'+fmtRp(x.q*x.price)+'</span></div>').join('')+'<div class="rowline"><b>Total produk</b><b class="num">'+fmtRp(t)+'</b></div></div>'+
  '<label class="field" for="sf-name">Nama<input id="sf-name" name="name" autocomplete="name" maxlength="80" value="'+esc(f.name||'')+'"></label>'+
  '<label class="field" for="sf-wa">Nomor WhatsApp<input id="sf-wa" name="tel" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="08xxxxxxxxxx" value="'+esc(f.wa||'')+'"></label>'+
  '<label class="field" for="sf-addr">Alamat pengiriman (boleh diisi nanti)<textarea id="sf-addr" maxlength="400">'+esc(f.address||'')+'</textarea></label>'+
  '<label class="field" for="sf-note">Catatan<input id="sf-note" maxlength="200" value="'+esc(f.note||'')+'"></label>'+
  '<p class="hint">Harga produk sudah termasuk fee dan pajak (all in) hingga tiba di Indonesia. Admin akan menghubungi Anda melalui WhatsApp untuk konfirmasi sebelum pembayaran.</p></div>'+
  '<div class="mf"><div class="grp"></div><div class="grp"><button type="button" class="btn btn-ghost" data-act="close-modal">Batal</button><button class="btn btn-primary" type="submit" id="sf-go">Kirim pesanan</button></div></div></form>';
}
function modalCatSent(m){
  return '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1"><div class="mh"><h1 id="mt" class="mt">Pesanan terkirim</h1>'+closeBtn+'</div><div class="mb"><p>Terima kasih! Pesananmu sudah masuk. Admin akan menghubungi lewat WhatsApp untuk konfirmasi, ongkir, dan pembayaran.</p></div><div class="mf"><div class="grp"></div><div class="grp"><button class="btn btn-primary" data-act="close-modal">Selesai</button></div></div></div>';
}
async function sendCart(){
  const L=cartItems(),name=$('#sf-name').value.trim(),wa=digits($('#sf-wa').value),errs=[];
  ui.sendForm={name:$('#sf-name').value,wa:$('#sf-wa').value,address:$('#sf-addr').value,note:$('#sf-note').value};
  if(!L.length)errs.push('Keranjang masih kosong.');
  if(name.length<2)errs.push('Isi nama kamu.');
  if(wa.length<9||wa.length>15)errs.push('Isi nomor WhatsApp yang benar (9 sampai 15 angka).');
  if(errs.length){showErr(errs,'#sendErr');return;}
  const b=$('#sf-go');if(b){b.disabled=true;b.textContent='Mengirim...';}
  const r=await catSubmit({name,wa,address:$('#sf-addr').value.trim(),note:$('#sf-note').value.trim(),items:L.map(x=>({id:x.i.id,v:x.v?x.v.id:'',q:x.q}))});
  if(!r.ok){if(b){b.disabled=false;b.textContent='Kirim pesanan';}showErr([r.error||'Pesanan belum terkirim. Coba lagi.'],'#sendErr');return;}
  ui.cart={};ui.sendForm=null;ui.modal={type:'catsent'};catRefresh();renderModal();
}
function modalCatReq(m){
  const R=(db.catReq||[]).slice().sort((a,b)=>a.status===b.status?(a.created<b.created?1:-1):(a.status==='baru'?-1:b.status==='baru'?1:0)),ed=can('orders',2);
  return '<div class="modal wide" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1"><div class="mh"><div><div class="eyebrow">Katalog</div><h1 id="mt" class="mt">Pesanan masuk</h1></div>'+closeBtn+'</div><div class="mb">'+
  (R.length?R.map(r=>{const st=REQST[r.status]||REQST.baru;
    return '<article class="card pad" style="margin-bottom:10px"><div class="qa" style="justify-content:space-between"><div><b>'+esc(r.name)+'</b> · <span class="num">'+esc(r.wa)+'</span><div class="sub">'+ago(r.created)+'</div></div>'+pill(st[0],st[1])+'</div>'+
    '<div style="margin:8px 0">'+r.items.map(i=>'<div class="rowline"><span>'+esc(i.name)+(i.variant?' ('+esc(i.variant)+')':'')+' × '+i.qty+'</span><span class="num">'+fmtRp(i.price*i.qty)+'</span></div>').join('')+'<div class="rowline"><b>Total produk</b><b class="num">'+fmtRp(r.total)+'</b></div></div>'+
    (r.address?'<div class="sub">Alamat: '+esc(r.address)+'</div>':'')+(r.note?'<div class="sub">Catatan: '+esc(r.note)+'</div>':'')+
    (ed?'<div class="qa" style="margin-top:8px">'+(r.status==='baru'?'<button class="btn btn-primary sm" data-act="req-make" data-id="'+esc(r.id)+'">Jadikan order</button><button class="btn btn-ghost sm" data-act="req-reject" data-id="'+esc(r.id)+'">Tolak</button>':(r.status==='diproses'&&r.orderId?'<button class="btn btn-ghost sm" data-act="open-order" data-id="'+esc(r.orderId)+'">Buka '+esc(r.orderId)+'</button>':'')+'<button class="btn btn-ghost sm" data-act="req-reopen" data-id="'+esc(r.id)+'">Tandai baru</button>')+'<a class="btn btn-ghost sm" href="'+esc(waLink(r.wa,'Halo '+r.name+', pesananmu dari katalog bawain_pls sudah kami terima.'))+'" target="_blank" rel="noopener">Chat WhatsApp</a></div>':'')+'</article>';}).join(''):'<div class="empty"><h3>Belum ada pesanan masuk</h3><p class="muted">Pesanan yang dikirim customer dari halaman katalog muncul di sini.</p></div>')+
  '</div></div>';
}
function reqSet(id,st,orderId){const r=db.catReq.find(x=>x.id===id);if(!r)return;r.status=st;if(orderId!==undefined)r.orderId=orderId;catPush({a:'req-status',id,status:st,orderId:r.orderId||''});}
function saveProfile(){
  const u=curUser(),v={name:$('#pr-name').value.trim(),email:$('#pr-email').value.trim(),phone:$('#pr-phone').value.trim()},errs=userErrs(v,u.id);
  if(errs.length){showErr(errs,'#profErr');return;}
  Object.assign(u,v);logEvt('Profil diperbarui: '+u.name);saveDB();ui.modal=null;toast('Profil disimpan');buildShell();refresh();
}
function switchUser(id){const u=db.users.find(x=>x.id===id&&x.active);if(!u)return;db.me=u.id;saveDB();ui.modal=null;buildShell();route();toast('Sekarang melihat sebagai '+u.name+' ('+u.role+')');}

/* ---------- customer: sosial, invoice visual, pelacakan, review ---------- */
const SOCIALS=[['instagram','Instagram'],['threads','Threads']];
const socialUrl=c=>c&&c.social&&c.social.handle?(c.social.type==='threads'?'https://www.threads.com/@':'https://www.instagram.com/')+encodeURIComponent(c.social.handle)+(c.social.type==='threads'?'':'/'):'';
const socialText=c=>c&&c.social&&c.social.handle?(c.social.type==='threads'?'Threads':'Instagram')+' @'+c.social.handle:'';
function feeRows(o,inf){
  const R=[],tt=isTitip(o),up=', sisa di atas 700 gr dihitung 1 kg';
  if(inf.bill&&(inf.rmb>0||inf.idr>0||!tt)){
    R.push(['Subtotal barang ('+[inf.rmb>0||!inf.idr?fmtY(inf.rmb)+' × kurs '+(+o.rate).toLocaleString('id-ID'):'',inf.idr>0?fmtRp(inf.idr)+' harga rupiah':''].filter(Boolean).join(' + ')+')',fmtRp(inf.sub)]);
    R.push(['Fee jastip ('+o.feePct+'%)',fmtRp(inf.gfee)]);
  }
  if(inf.bm){inf.brows.forEach(b=>{const pt=[];if(b.w.kg)pt.push(b.w.kg+' kg × '+fmtRp(o.rateKg));if(b.w.blocks)pt.push(b.w.blocks+' × 100 gr × '+fmtRp(o.rate100)+(b.w.capped?' (maks. tarif 1 kg)':''));
    R.push(['Biaya berat '+b.pid+' · '+fmtW(b.g)+(pt.length?' ('+pt.join(' + ')+(b.w.up?up:'')+')':''),fmtRp(b.w.fee)]);
    if(b.vl>0)R.push(['Biaya volume '+b.pid+' · '+fmtL(b.vl)+' liter × '+fmtRp(o.volRateL),fmtRp(b.vfee)]);else if(b.vg>0)R.push(['Biaya volume '+b.pid+' · '+fmtW(b.vg),fmtRp(b.vfee)]);});}
  if(!inf.bm&&(inf.wo?inf.done:tt)){
    const parts=[];if(inf.kg)parts.push(inf.kg+' kg × '+fmtRp(o.rateKg));if(inf.blocks)parts.push(inf.blocks+' × 100 gr × '+fmtRp(o.rate100)+(inf.capped?' (maks. tarif 1 kg)':''));
    R.push(['Biaya berat '+fmtW(inf.grams)+(inf.wo?' (hasil timbang)':'')+(parts.length?' ('+parts.join(' + ')+(inf.wup?up:'')+')':''),fmtRp(inf.wfee)]);
  }
  if(inf.bm){}else if(inf.vl>0)R.push(['Biaya volume '+fmtL(inf.vl)+' liter × '+fmtRp(o.volRateL),fmtRp(inf.vfee)]);
  else if(inf.vg>0)R.push(['Biaya volume '+fmtW(inf.vg)+' ('+[inf.vkg?inf.vkg+' kg × '+fmtRp(o.volRateKg):'',inf.vblocks?inf.vblocks+' × 100 gr × '+fmtRp(o.volRate100)+(inf.vcapped?' (maks. tarif 1 kg)':''):''].filter(Boolean).join(' + ')+(inf.vup?up:'')+')',fmtRp(inf.vfee)]);
  if(inf.wpend)R.push([inf.bm?'Biaya berat barang yang belum ditimbang':'Biaya berat'+((inf.vgEst>0||inf.vlEst>0)?' dan volume':''),'Menunggu penimbangan']);
  if(inf.pack>0)R.push(['Biaya packing dan ongkir kurir',fmtRp(inf.pack)]);
  if(inf.extra>0)R.push(['Biaya tambahan',fmtRp(inf.extra)]);
  return R;
}
const paysOf=o=>db.payments.filter(p=>p.orderId===o.id).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:(a.id<b.id?-1:1));
const STAMP={unpaid:['BELUM BAYAR','bad'],partial:['BELUM LUNAS','warn'],paid:['LUNAS','ok'],over:['KELEBIHAN BAYAR','sand'],cancelled:['DIBATALKAN','mute']};
function balanceHtml(inf,cls){
  if(inf.hide)return '';
  if(inf.st==='cancelled')return '';
  if(inf.due>0)return '<div class="'+cls+' due"><span>Sisa tagihan</span><strong>'+fmtRp(inf.due)+'</strong></div>';
  if(inf.due<0)return '<div class="'+cls+' over"><span>Kelebihan bayar</span><strong>'+fmtRp(-inf.due)+'</strong></div><p class="inv-note">Kelebihan bayar akan dikembalikan atau dipotong dari order berikutnya sesuai kesepakatan.</p>';
  return '<div class="'+cls+' paid"><span>Status pembayaran</span><strong>Lunas</strong></div>';
}
function invoiceHtml(o){
  const c=custById(o.customerId),inf=info(o),pays=paysOf(o),st=STAMP[inf.st],act=o.items.filter(i=>i.status!=='cancelled'),tt=isTitip(o),bp=tt&&inf.bill&&(inf.rmb>0||inf.idr>0);
  const items=act.map((i,n)=>tt?
    '<tr><td>'+(n+1)+'</td><td><b>'+esc(i.name)+'</b>'+(i.variant?'<small>'+esc(i.variant)+'</small>':'')+(i.vol?'<small>Volume '+i.dl+' × '+i.dw+' × '+i.dh+' cm</small>':'')+'</td><td class="r">'+i.qty+'</td>'+(o.wmode==='order'?'':'<td class="r">'+fmtW(i.qty*(i.grams||0))+'</td>')+(bp?'<td class="r">'+(i.rmb>0?priceTxt(i)+(isIdr(i)?'':'<small>'+fmtRp(i.rmb*o.rate)+'</small>'):'—')+'</td>':'')+'</tr>':
    '<tr><td>'+(n+1)+'</td><td><b>'+esc(i.name)+'</b>'+(i.variant?'<small>'+esc(i.variant)+'</small>':'')+(i.vol?'<small>Volume '+i.dl+' × '+i.dw+' × '+i.dh+' cm</small>':'')+'</td><td class="r">'+i.qty+'</td><td class="r">'+priceTxt(i)+(isIdr(i)?'':'<small>'+fmtRp(i.rmb*o.rate)+'</small>')+'</td><td class="r">'+fmtRp(i.qty*unitRp(i,o.rate))+'</td></tr>').join('');
  const head=tt?'<tr><th>#</th><th>Barang</th><th class="r">Qty</th>'+(o.wmode==='order'?'':'<th class="r">Berat</th>')+(bp?'<th class="r">Harga</th>':'')+'</tr>':'<tr><th>#</th><th>Produk</th><th class="r">Qty</th><th class="r">Harga</th><th class="r">Jumlah</th></tr>';
  return '<div class="inv" id="invCard"><div class="inv-top"><div class="inv-brand">'+logoImg(54)+'<div><b>bawain_pls</b><small>Jastip China · Indonesia</small></div></div><div class="inv-no"><div class="inv-h">'+(o.wmode==='order'?(inf.done?'Invoice akhir':'Invoice awal'):'Invoice')+'</div><div class="inv-n">'+invNo(o)+'</div><div class="inv-d">'+fmtDate(o.date)+'</div><span class="inv-stamp '+st[1]+'">'+st[0]+'</span></div></div>'+
  '<div class="inv-body"><div class="inv-two"><div class="inv-box"><h3>Ditagihkan kepada</h3><b>'+esc(c?c.name:'-')+'</b><div>'+esc(c?c.wa:'')+'</div>'+(c&&c.social&&c.social.handle?'<div>'+esc(socialText(c))+'</div>':'')+(c&&c.city?'<div class="inv-m">'+esc(c.city)+'</div>':'')+'</div><div class="inv-box"><h3>Detail order</h3><div>No. order <b>'+o.id+'</b></div><div>Jenis <b>'+(tt?'Titip paket':'Jastip beli')+'</b></div><div>Platform <b>'+esc(o.platform)+'</b></div></div></div>'+
  '<table class="inv-t"><thead>'+head+'</thead><tbody>'+items+'</tbody></table>'+
  '<div class="inv-rows">'+feeRows(o,inf).map(r=>'<div><span>'+esc(r[0])+'</span><span>'+r[1]+'</span></div>').join('')+'<div class="inv-tot"><span>'+(inf.wpend?'Total sementara':'Total tagihan')+'</span><span>'+fmtRp(inf.total)+'</span></div></div>'+
  '<div class="inv-box"><h3>Pembayaran diterima</h3>'+(pays.length?pays.map(p=>'<div class="inv-pay"><span>'+fmtDate(p.date)+' · '+esc(p.type)+' · '+esc(p.method)+'</span><span>'+(p.type==='Refund'?'-':'')+fmtRp(p.amount)+'</span></div>').join('')+'<div class="inv-pay sum"><span>Total dibayar</span><span>'+fmtRp(inf.paid)+'</span></div>':'<div class="inv-m">Belum ada pembayaran.</div>')+'</div>'+
  balanceHtml(inf,'inv-bal')+
  (inf.due>0&&db.settings.pay?'<div class="inv-box"><h3>Cara pembayaran</h3><div>'+esc(db.settings.pay).replace(/\n/g,'<br>')+'</div></div>':'')+'</div>'+
  '<div class="inv-foot">Terima kasih sudah belanja di bawain_pls ♡<br><span>Simpan invoice ini sebagai bukti transaksi.</span></div></div>';
}
function modalInvoice(m){
  const o=orderById(m.id);if(!o)return modalGone();
  const c=custById(o.customerId),text=ui.invView==='text';
  return '<div class="modal wide" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1"><div class="mh"><div><div class="eyebrow">Invoice</div><h1 id="mt" class="mt">'+invNo(o)+'</h1></div>'+closeBtn+'</div><div class="mb"><div class="seg" role="group" aria-label="Tampilan invoice"><button type="button" data-act="inv-view" data-v="card" aria-pressed="'+!text+'">Gambar</button><button type="button" data-act="inv-view" data-v="text" aria-pressed="'+text+'">Teks WhatsApp</button></div>'+(text?'<pre class="invbox">'+esc(invoiceText(o))+'</pre>':invoiceHtml(o))+'<p class="hint">Unduh gambar atau PDF, lalu lampirkan di chat WhatsApp customer. Tombol WhatsApp membuka chat dengan teks invoice. Lampiran file tidak bisa ditambahkan otomatis oleh browser.</p></div>'+
  '<div class="mf"><button class="btn btn-ghost" data-act="open-order" data-id="'+o.id+'">Kembali ke order</button><div class="grp"><button class="btn btn-ghost" data-act="inv-img" data-id="'+o.id+'" data-f="jpg">'+ic('file',16)+' Unduh JPG</button><button class="btn btn-ghost" data-act="inv-img" data-id="'+o.id+'" data-f="pdf">'+ic('file',16)+' Unduh PDF</button><button class="btn btn-ghost" data-act="copy-invoice" data-id="'+o.id+'">'+ic('copy',16)+' Salin teks</button>'+(c?'<a class="btn btn-primary" href="'+waLink(c.wa,invoiceText(o))+'" target="_blank" rel="noopener">Kirim via WhatsApp</a>':'')+'</div></div></div>';
}
function modalInvImg(m){
  const ok=/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(m.src||'');
  return '<div class="modal wide" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1"><div class="mh"><div><div class="eyebrow">Invoice</div><h1 id="mt" class="mt">Simpan gambar invoice</h1></div>'+closeBtn+'</div><div class="mb"><p class="hint">Unduhan langsung tidak tersedia di tampilan ini. Klik kanan atau tekan lama gambar, lalu pilih simpan.</p>'+(ok?'<img src="'+m.src+'" alt="Gambar invoice" style="width:100%;border-radius:14px">':'')+'</div><div class="mf"><button class="btn btn-ghost" data-act="invoice" data-id="'+m.id+'">Kembali</button></div></div>';
}
function loadLib(url,test){return new Promise((res,rej)=>{if(test())return res();const s=document.createElement('script');s.src=url;s.onload=()=>test()?res():rej(new Error('lib'));s.onerror=()=>rej(new Error('lib'));document.head.appendChild(s);});}
async function invoiceCanvas(o){
  await loadLib('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',()=>!!window.html2canvas);
  const host=document.createElement('div');host.className='inv-export';host.style.cssText='position:fixed;left:-10000px;top:0;width:640px;z-index:-1';host.innerHTML=invoiceHtml(o);document.body.appendChild(host);
  try{if(document.fonts&&document.fonts.ready)await document.fonts.ready;return await window.html2canvas(host.firstElementChild,{scale:2,backgroundColor:'#FFF9F5',useCORS:true,logging:false});}finally{host.remove();}
}
const fileSafe=s=>String(s).replace(/[^A-Za-z0-9 ._-]/g,'').trim().replace(/\s+/g,'-')||'invoice';
async function exportData(){
  if(!can('settings',2)){toast(NOPERM);return;}
  try{
    const dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;
    if(!dl){toast('Unduh tidak tersedia di tampilan ini.');return;}
    const body=JSON.stringify({app:'bawain-pls',format:1,exported:new Date().toISOString(),data:db});
    await dl.save({filename:'bawain-pls-cadangan-'+todayISO()+'.json',data:new Blob([body],{type:'application/json'})});
    toast('File cadangan siap');
  }catch(e){toast(e&&e.code==='declined'?'Unduhan dibatalkan':'Gagal membuat cadangan.');}
}
function importData(f){
  const bad=m=>{const el=$('#impErr');if(el){el.textContent=m;el.hidden=false;}else toast(m);};
  if(!can('settings',2)){toast(NOPERM);return;}
  if(!f)return;
  if(f.size>40*1024*1024){bad('File terlalu besar (maks. 40 MB).');return;}
  const rd=new FileReader();
  rd.onerror=()=>bad('File tidak bisa dibaca.');
  rd.onload=()=>{
    let j;try{j=JSON.parse(rd.result);}catch(e){bad('File bukan JSON yang valid.');return;}
    if(!j||j.app!=='bawain-pls'||j.format!==1||!j.data||typeof j.data!=='object'){bad('Ini bukan file cadangan bawain_pls.');return;}
    const d=j.data,arr=['customers','orders','payments'];
    for(const k of arr)if(!Array.isArray(d[k])){bad('File cadangan rusak: bagian '+k+' tidak ada.');return;}
    if(!d.seq||typeof d.seq!=='object'||!d.orders.every(o=>o&&typeof o.id==='string'&&Array.isArray(o.items))){bad('File cadangan rusak: data order tidak lengkap.');return;}
    if(d.users&&(!Array.isArray(d.users)||!d.users.some(u=>u&&u.role==='Super Admin'&&u.active!==false))){bad('File cadangan tidak punya Super Admin yang aktif.');return;}
    d.settings=Object.assign({rate:2300,feePct:10,rateKg:90000,rate100:10000,volDiv:6000,volRateKg:90000,volRate100:10000,volRateL:6000,packOpts:defPack(),pay:''},d.settings||{});
    const info=d.orders.length+' order, '+d.customers.length+' customer, '+d.payments.length+' pembayaran';
    askConfirm({title:'Impor cadangan?',body:'Semua data di browser ini diganti dengan isi file ('+info+'). Data saat ini tidak bisa dikembalikan.',ok:'Impor dan ganti',danger:true},()=>{
      const old=db;
      try{
        db=norm(d);if(!db.users.some(u=>u.id===db.me))db.me=db.users[0].id;
        if(!saveDB()){db=old;toast('Penyimpanan browser penuh. Impor dibatalkan.');return;}
        toast('Data berhasil diimpor');refresh();
      }catch(e){db=old;toast('Impor gagal. Data lama tetap dipakai.');}
    },{type:'settings'});
  };
  rd.readAsText(f);
}
async function downloadReviewPhotos(id){
  const r=db.reviews.find(x=>x.id===id);if(!r||ui.busy)return;const ph=(r.photos||[]).filter(okPhoto);if(!ph.length)return;
  ui.busy=true;
  try{
    const dl=await window.claude.use('downloads');
    const base='Review-'+r.id+'-'+fileSafe(rvCust(r));
    for(let i=0;i<ph.length;i++){
      const bl=await (await fetch(ph[i],{credentials:'same-origin'})).blob();
      await dl.save({filename:base+'-'+(i+1)+'.jpg',data:bl});
    }
    toast(ph.length+' foto siap');
  }catch(e){toast(e&&e.code==='declined'?'Unduhan dibatalkan':'Gagal mengunduh foto.');}
  finally{ui.busy=false;}
}
async function exportInvoice(o,fmt){
  if(ui.busy)return;ui.busy=true;toast('Membuat '+(fmt==='pdf'?'PDF':'gambar')+' invoice...');
  try{
    const cv=await invoiceCanvas(o),name='Invoice-'+invNo(o).slice(4)+'-'+fileSafe(custName(o.customerId));
    const dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;
    const jpg=cv.toDataURL('image/jpeg',0.92);
    if(fmt==='pdf'){
      await loadLib('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',()=>!!(window.jspdf&&window.jspdf.jsPDF));
      const w=cv.width/2,h=cv.height/2,pdf=new window.jspdf.jsPDF({orientation:w>h?'l':'p',unit:'px',format:[w,h],hotfixes:['px_scaling']});
      pdf.addImage(jpg,'JPEG',0,0,w,h);
      const blob=pdf.output('blob');
      if(!dl){toast('Unduh PDF tidak tersedia di tampilan ini. Gunakan JPG atau screenshot.');return;}
      await dl.save({filename:name+'.pdf',data:blob});toast('PDF invoice siap');return;
    }
    if(!dl){ui.modal={type:'invimg',id:o.id,src:jpg};renderModal();return;}
    const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',0.92));
    await dl.save({filename:name+'.jpg',data:blob});toast('Gambar invoice siap');
  }catch(e){if(e&&e.code==='declined')toast('Unduhan dibatalkan');else toast('Gagal membuat file invoice. Coba lagi atau pakai teks WhatsApp.');}
  finally{ui.busy=false;}
}
/* tracking */
function ensureToken(o){if(!o.token){o.token=genToken();saveDB();}return o.token;}
const custTrackUrl=c=>location.origin+'/lacak/'+c.token;
function custLinkText(c){return 'Halo '+c.name.split(' ')[0]+' ♡\nIni link untuk melihat semua pesananmu di bawain_pls: progres, rincian, dan sisa tagihan. Pesanan berikutnya otomatis muncul di link yang sama, jadi cukup simpan satu link ini.\n\n'+custTrackUrl(c)+'\n\nKalau ada yang ingin ditanyakan, balas chat ini ya.';}
const trackUrl=o=>location.origin+'/lacak/'+ensureToken(o);
function reviewText(o){const c=custById(o.customerId),u=trackUrl(o);return 'Halo '+(c?c.name.split(' ')[0]:'kak')+' ♡\nPesanan '+o.id+' sudah sampai. Terima kasih sudah belanja di bawain_pls!\n\nCek rincian pesanan dan tulis review (boleh dengan foto) di sini:\n'+u+'\n\nReview kamu sangat berarti buat kami.';}
function modalTrackLink(m){
  const o=orderById(m.id);if(!o)return modalGone();const u=trackUrl(o),c=custById(o.customerId),hasRv=db.reviews.some(r=>r.orderId===o.id);
  return '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1"><div class="mh"><div><div class="eyebrow">'+o.id+'</div><h1 id="mt" class="mt">'+(m.deliver?'Paket terkirim, minta review?':'Link pelacakan customer')+'</h1></div>'+closeBtn+'</div><div class="mb">'+(m.deliver?'<p>'+(hasRv?'Order ini sudah punya review.':'Kirim link ke '+esc(c?c.name:'customer')+' agar bisa menulis review.')+'</p>':'')+'<p class="muted">Halaman ini menampilkan progres order, rincian biaya, pembayaran, dan paket, tanpa data customer lain. Customer juga bisa memberi review setelah paket terkirim.</p><label class="field" for="tl-url">Link<input id="tl-url" readonly value="'+esc(u)+'"></label></div><div class="mf"><button class="btn btn-ghost" data-act="open-order" data-id="'+o.id+'">Kembali ke order</button><div class="grp"><button class="btn btn-ghost" data-act="copy-track" data-id="'+o.id+'">'+ic('copy',16)+' Salin link</button><button class="btn btn-ghost" data-act="open-track" data-id="'+o.id+'">Lihat sebagai customer</button>'+(c&&c.wa?'<a class="btn btn-primary" href="'+esc(waLink(c.wa,reviewText(o)))+'" target="_blank" rel="noopener">Kirim ke WhatsApp</a>':'')+'</div></div></div>';
}
const SHRANK={waiting:0,recv_cn:1,shipped_cn:2,carried:2,transit:3,arrived_id:4,customs:4,packed_id:5,ready_local:5,to_customer:6,out_delivery:6,delivered:7,done:8,issue:0};
function orderRank(o){
  const its=o.items.filter(i=>i.status!=='cancelled'),pk=db.packages.filter(k=>k.items.some(x=>x.orderId===o.id));
  const allPacked=its.length>0&&its.every(i=>packedQty(o.id,i.id)>=i.qty);
  return {pk,allPacked,rank:allPacked&&pk.length?Math.min.apply(null,pk.map(k=>SHRANK[k.ship.status]||0)):0};
}
function trackSteps(o){
  const its=o.items.filter(i=>i.status!=='cancelled'),inf=info(o),tt=isTitip(o),R=orderRank(o),pays=paysOf(o).filter(p=>p.type!=='Refund');
  const bought=its.length>0&&its.every(i=>i.status!=='pending'),recv=its.length>0&&its.every(i=>(i.recv||0)>=i.qty),ready=R.allPacked&&R.pk.every(k=>k.status==='packed'||k.status==='ready');
  const sd=R.pk.map(k=>k.ship.shipDate).filter(Boolean).sort()[0]||'',ad=R.pk.map(k=>k.ship.arriveDate).filter(Boolean).sort().slice(-1)[0]||'';
  const S=[{l:'Order dibuat',done:true,date:o.date},{l:'Pembayaran diterima',done:inf.paid>0,date:pays[0]?pays[0].date:'',d:inf.paid>0?(inf.due<=0?'Lunas':'Dibayar '+fmtRp(inf.paid)+' dari '+fmtRp(inf.total)):'Menunggu pembayaran'}];
  if(!tt)S.push({l:'Barang dibeli di China',done:bought,d:bought?'':its.filter(i=>i.status!=='pending').length+' dari '+its.length+' barang sudah dibeli'});
  S.push({l:tt?'Barang tiba di China':'Barang diterima di China',done:recv,d:recv?'':its.filter(i=>(i.recv||0)>=i.qty).length+' dari '+its.length+' barang diterima'},{l:'Dipacking',done:ready},{l:'Dalam perjalanan dari China',done:R.rank>=2,date:R.rank>=2?sd:''},{l:'Tiba di Indonesia',done:R.rank>=4},{l:R.pk.some(k=>delivOf(k.ship)==='pickup')?'Siap diambil':'Dikirim ke alamatmu',done:R.rank>=6},{l:R.pk.some(k=>delivOf(k.ship)==='pickup')?'Paket diambil':'Paket terkirim',done:R.rank>=7,date:R.rank>=7?ad:''});
  const cur=S.findIndex(s=>!s.done);S.forEach((s,i)=>{s.cur=i===cur;});
  return {S,R};
}
function itemTrackLabel(o,i){
  if(i.status==='cancelled')return pill('Dibatalkan','mute');
  const pq=packedQty(o.id,i.id);
  if(pq>=i.qty)return pill('Sudah dipacking','ok');
  if((i.recv||0)>=i.qty)return pill('Sudah diterima di China','ok');
  if((i.recv||0)>0)return pill('Diterima '+i.recv+' dari '+i.qty,'sand');
  return itemPill(i.status==='partial'?'pending':i.status,o);
}
function pageTrackHome(){
  const back=ui.fromAdmin?'<div class="ro-banner">Pratinjau halaman customer. <button class="linkbtn" data-act="back-admin">Kembali ke aplikasi</button></div>':'';
  const c=db.customers.find(x=>x.token&&x.token===ui.ctoken);
  if(!c)return back+'<div class="trk"><div class="card pad">'+empty('Link tidak ditemukan','Link ini salah atau sudah tidak berlaku. Hubungi penjual untuk meminta link baru.','','')+'</div></div>';
  const os=db.orders.filter(o=>o.customerId===c.id).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:(a.id<b.id?1:-1));
  let due=0,run=0;
  const cards=os.map(o=>{
    const inf=info(o),T=trackSteps(o),cur=T.S.find(s=>s.cur);
    if(!o.cancelled){if(inf.due>0)due+=inf.due;if(cur)run++;}
    const its=o.items.filter(i=>i.status!=='cancelled'),f=its[0],rv=db.reviews.find(r=>r.orderId===o.id);
    const st=o.cancelled?pill('Dibatalkan','mute'):cur?pill(cur.l,'rose'):pill('Selesai','ok');
    return '<button type="button" class="trk-ord" data-act="trk-open" data-oid="'+o.id+'"><div class="row"><b>'+o.id+'</b>'+st+'</div><div class="sub">'+fmtDate(o.date)+' · '+(isTitip(o)?'Titip paket':'Jastip beli')+' · '+esc(f?f.name:'')+(its.length>1?' +'+(its.length-1):'')+'</div><div class="row num" style="margin-top:8px"><span>Total '+fmtRp(inf.total)+'</span>'+(o.cancelled?'':inf.due>0?'<span class="due-t">Sisa '+fmtRp(inf.due)+'</span>':'<span class="ok-t">Lunas</span>')+'</div>'+(!o.cancelled&&!cur&&!rv&&T.R.rank>=7?'<div class="sub" style="margin-top:6px">Belum diberi review</div>':'')+'</button>';
  });
  return back+'<div class="trk"><div class="trk-head"><span class="brand-mark">'+logoImg(84)+'</span><div class="eyebrow">Pesanan kamu</div><h1>Halo, '+esc(c.name.split(' ')[0])+'</h1><p class="muted">Semua pesananmu ada di satu halaman ini. Pesanan baru muncul otomatis.</p></div>'+
  '<section class="card pad"><div class="stat3"><div class="box"><div class="sub">Total sisa tagihan</div><div class="v num">'+fmtRp(due)+'</div></div><div class="box"><div class="sub">Pesanan berjalan</div><div class="v num">'+run+'</div></div><div class="box"><div class="sub">Semua pesanan</div><div class="v num">'+os.length+'</div></div></div>'+(due>0||!os.length?'':'<p class="hint" style="margin-top:8px">Semua tagihan sudah lunas. Terima kasih ♡</p>')+'</section>'+
  '<section class="stack">'+(cards.length?cards.join(''):'<div class="card pad">'+empty('Belum ada pesanan','Pesananmu akan muncul di sini.','','')+'</div>')+'</section><p class="muted" style="text-align:center;font-size:12px">bawain_pls · halaman ini hanya untuk pesananmu</p></div>';
}
function pageTrack(){
  const o=db.orders.find(x=>x.token&&x.token===ui.token);
  const back=(ui.fromAdmin?'<div class="ro-banner">Pratinjau halaman customer. <button class="linkbtn" data-act="back-admin">Kembali ke aplikasi</button></div>':'')+(ui.ctoken?'<div class="trk" style="margin-bottom:10px"><div><button class="linkbtn" data-act="trk-home">← Semua pesanan</button></div></div>':'');
  if(!o)return back+'<div class="trk"><div class="card pad">'+empty('Link tidak ditemukan','Link pelacakan ini salah atau sudah tidak berlaku. Hubungi penjual untuk meminta link baru.','','')+'</div></div>';
  const c=custById(o.customerId),inf=info(o),T=trackSteps(o),R=T.R,pays=paysOf(o),rv=db.reviews.find(r=>r.orderId===o.id),can=R.rank>=7;
  const issue=R.pk.some(k=>k.ship.status==='issue');
  const first=(c?c.name:'').split(' ')[0];
  const steps=o.cancelled?'<p class="muted">Order ini dibatalkan.</p>':'<ol class="tl">'+T.S.map(s=>'<li class="'+(s.done?'done':s.cur?'cur':'')+'"><span class="dot" aria-hidden="true">'+(s.done?'✓':'')+'</span><div><div class="tl-t">'+esc(s.l)+(s.cur?' '+pill('Sedang berjalan','rose'):'')+'</div><div class="sub">'+[s.date?fmtDate(s.date):'',s.d||''].filter(Boolean).map(esc).join(' · ')+'</div></div></li>').join('')+'</ol>';
  const pk=R.pk.map(k=>{const s=k.ship,mine=k.items.filter(x=>x.orderId===o.id).reduce((a,x)=>a+x.qty,0);return '<div class="box"><div class="sec-head" style="margin-bottom:6px"><b>'+k.id+'</b>'+pill(shLabel(s.status,s),SHST[s.status][1])+'</div><div class="sub">'+mine+' pcs dari order ini · '+esc(s.method||'')+(k.grams?' · '+fmtW(k.grams):'')+'</div>'+(s.tracking?'<div class="sub">Kode atau resi: <b>'+esc(s.tracking)+'</b></div>':'')+(s.shipDate?'<div class="sub">Berangkat: '+fmtDate(s.shipDate)+'</div>':'')+(s.arriveDate?'<div class="sub">Tiba: '+fmtDate(s.arriveDate)+'</div>':'')+(delivOf(s)==='pickup'?(s.pickup?'<div class="sub">Ambil sendiri di: <b>'+esc(s.pickup)+'</b></div>':''):(s.courier?'<div class="sub">Kurir lokal: <b>'+esc(s.courier)+'</b></div>':''))+(s.checkoutUrl&&/^https:\/\//i.test(s.checkoutUrl)?'<div style="margin-top:8px"><a class="btn btn-primary sm" href="'+esc(s.checkoutUrl)+'" target="_blank" rel="noopener">Buka link checkout kurir</a></div>':'')+'</div>';}).join('');
  const items=o.items.map(i=>'<div class="pay-li"><span class="'+(i.status==='cancelled'?'strike':'')+'"><b>'+esc(i.name)+'</b> × '+i.qty+'<div class="sub">'+esc(i.variant||'')+'</div></span>'+itemTrackLabel(o,i)+'</div>').join('');
  const fees=feeRows(o,inf).map(r=>'<div><span class="muted">'+esc(r[0])+'</span><span>'+r[1]+'</span></div>').join('');
  const pay='<div class="sumrows num">'+fees+'<div class="tot"><span>Total tagihan</span><span>'+fmtRp(inf.total)+'</span></div><div><span class="muted">Sudah dibayar</span><span>'+fmtRp(inf.paid)+'</span></div></div>'+balanceHtml(inf,'trk-bal')+(pays.length?'<div class="h3" style="margin-top:12px">Riwayat pembayaran</div>'+pays.map(p=>'<div class="pay-li"><span>'+fmtDate(p.date)+' · '+esc(p.type)+'<div class="sub">'+esc(p.method)+'</div></span><b class="'+(p.type==='Refund'?'neg':'')+'">'+(p.type==='Refund'?'-':'')+fmtRp(p.amount)+'</b></div>').join(''):'')+(inf.due>0&&db.settings.pay?'<div class="box" style="margin-top:10px"><div class="h3">Cara pembayaran</div><div>'+esc(db.settings.pay).replace(/\n/g,'<br>')+'</div></div>':'');
  return back+'<div class="trk"><div class="trk-head"><span class="brand-mark">'+logoImg(84)+'</span><div class="eyebrow">Pelacakan pesanan</div><h1>Halo, '+esc(first||'customer')+'</h1><p class="muted">'+o.id+' · '+fmtDate(o.date)+' · '+(isTitip(o)?'Titip paket':'Jastip beli')+'</p></div>'+
  (issue?'<div class="err">Ada kendala pada pengiriman paketmu. Tim kami sedang menanganinya dan akan menghubungimu.</div>':'')+
  '<section class="card pad"><h2 class="h2" style="margin-bottom:12px">Progres order</h2>'+steps+'</section>'+
  (R.pk.length?'<section class="card pad"><h2 class="h2" style="margin-bottom:12px">Paket</h2><div class="stack">'+pk+'</div></section>':'')+
  '<section class="card pad"><h2 class="h2" style="margin-bottom:8px">Barang</h2>'+items+'</section>'+
  '<section class="card pad"><h2 class="h2" style="margin-bottom:10px">Rincian biaya dan pembayaran</h2>'+pay+'</section>'+
  reviewSection(o,rv,can)+'<p class="muted" style="text-align:center;font-size:12px">bawain_pls · halaman ini hanya untuk order kamu</p></div>';
}
const starsHtml=n=>'<span class="stars-ro" aria-label="Rating '+n+' dari 5">'+[1,2,3,4,5].map(i=>'<span class="'+(i<=n?'on':'')+'">★</span>').join('')+'</span>';
const okPhoto=s=>/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(s||'')||/^\/api\/photo\/[0-9a-f-]{36}(\?t=[0-9a-f]{32})?$/.test(s||'');
const photosHtml=r=>(r.photos||[]).filter(okPhoto).length?'<div class="rv-photos">'+r.photos.map((s,i)=>okPhoto(s)?'<button type="button" class="rv-ph" data-act="photo-open" data-r="'+r.id+'" data-i="'+i+'" aria-label="Perbesar foto '+(i+1)+'"><img src="'+s+'" alt="Foto review '+(i+1)+'"></button>':'').join('')+'</div>':'';
function reviewSection(o,rv,can){
  if(o.cancelled)return '';
  if(rv)return '<section class="card pad"><h2 class="h2" style="margin-bottom:8px">Review kamu</h2><div>'+starsHtml(rv.rating)+'</div>'+(rv.text?'<p style="margin:8px 0">'+esc(rv.text)+'</p>':'')+photosHtml(rv)+(rv.status==='pending'?'<p class="hint" style="margin-top:8px">Reviewmu sedang ditinjau. Setelah disetujui, review dan fotomu bisa tampil di halaman testimoni bawain_pls dengan nama yang disamarkan. Terima kasih ♡</p>':rv.status==='shown'?'<p class="hint" style="margin-top:8px">Reviewmu tampil di halaman testimoni bawain_pls dengan nama yang disamarkan. Terima kasih ♡</p>':'<p class="hint" style="margin-top:8px">Terima kasih sudah berbelanja ♡</p>')+'</section>';
  if(!can)return '<section class="card pad"><h2 class="h2" style="margin-bottom:6px">Review</h2><p class="muted">Kamu bisa memberi rating dan review setelah paketmu terkirim.</p></section>';
  const r=ui.rv;
  return '<section class="card pad"><h2 class="h2" style="margin-bottom:6px">Beri review</h2><p class="muted" style="margin-bottom:10px">Bagaimana pengalamanmu? Foto barang yang kamu terima juga boleh dilampirkan. Review dan foto bisa tampil di halaman testimoni bawain_pls setelah kami tinjau, dengan nama yang disamarkan.</p><form id="reviewForm" novalidate autocomplete="off" class="stack"><div id="rvErr" class="err" role="alert" hidden></div><div><div class="h3">Rating</div><div class="stars" role="group" aria-label="Rating">'+[1,2,3,4,5].map(i=>'<button type="button" class="star'+(i<=r.rating?' on':'')+'" data-act="rv-star" data-v="'+i+'" aria-label="'+i+' bintang" aria-pressed="'+(i<=r.rating)+'">★</button>').join('')+'</div></div><label class="field" for="rv-text">Review<textarea id="rv-text" data-rvtext maxlength="600" placeholder="Ceritakan barang, packing, dan pengirimannya">'+esc(r.text)+'</textarea></label><div><div class="h3">Foto (opsional, maksimal 3)</div><div id="rvPrev">'+rvPrevHtml()+'</div><label class="btn btn-soft sm" for="rv-file" style="margin-top:8px">'+ic('plus',16)+' Tambah foto</label><input id="rv-file" type="file" accept="image/jpeg,image/png,image/webp" multiple data-rvphoto style="position:absolute;width:1px;height:1px;opacity:0"></div><button class="btn btn-primary" type="submit">Kirim review</button></form></section>';
}
const rvPrevHtml=()=>ui.rv.photos.length?'<div class="rv-photos">'+ui.rv.photos.map((s,i)=>'<span class="rv-ph"><img src="'+s+'" alt="Foto '+(i+1)+'"><button type="button" class="icon-btn sm" data-act="rv-rm" data-i="'+i+'" aria-label="Hapus foto '+(i+1)+'">'+ic('x',14)+'</button></span>').join('')+'</div>':'';
function shrinkPhoto(file){
  return new Promise((res,rej)=>{
    if(!/^image\//.test(file.type)){rej(new Error('Pilih file gambar.'));return;}
    if(file.size>15*1024*1024){rej(new Error('Foto terlalu besar (maks. 15 MB).'));return;}
    const fr=new FileReader();fr.onerror=()=>rej(new Error('Foto tidak bisa dibaca.'));
    fr.onload=()=>{const im=new Image();im.onerror=()=>rej(new Error('File ini bukan gambar yang valid.'));im.onload=()=>{const mx=800,sc=Math.min(1,mx/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(im.width*sc));cv.height=Math.max(1,Math.round(im.height*sc));const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.drawImage(im,0,0,cv.width,cv.height);res(cv.toDataURL('image/jpeg',0.72));};im.src=fr.result;};
    fr.readAsDataURL(file);
  });
}
async function addReviewPhotos(files){
  const L=Array.from(files),err=[];
  for(const f of L){if(ui.rv.photos.length>=3){err.push('Maksimal 3 foto.');break;}try{ui.rv.photos.push(await shrinkPhoto(f));}catch(e){err.push(e.message);}}
  const p=$('#rvPrev');if(p)p.innerHTML=rvPrevHtml();
  if(err.length)toast(err[0]);
}
function saveReview(){
  const o=db.orders.find(x=>x.token&&x.token===ui.token);if(!o)return;
  if(!PUB){toast('Ini pratinjau. Review hanya bisa dikirim customer lewat linknya.');return;}
  const errs=[],R=orderRank(o);
  if(R.rank<7)errs.push('Review dibuka setelah paket terkirim.');
  if(db.reviews.some(r=>r.orderId===o.id))errs.push('Order ini sudah punya review.');
  if(!(ui.rv.rating>=1&&ui.rv.rating<=5))errs.push('Pilih rating 1 sampai 5 bintang.');
  const text=(($('#rv-text')||{}).value||'').trim();
  if(text.length>600)errs.push('Review maksimal 600 karakter.');
  if(errs.length){showErr(errs,'#rvErr');return;}
  if(ui.busy)return;ui.busy=true;const btn=$('#reviewForm button[type=submit]');if(btn)btn.disabled=true;
  fetch('/api/review',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:ui.token,rating:ui.rv.rating,text,photos:ui.rv.photos})})
    .then(r=>r.json().catch(()=>({error:'Respons server tidak dikenali.'})).then(j=>({r,j})))
    .then(async x=>{
      if(!x.r.ok||x.j.error){showErr([x.j.error||'Review gagal dikirim. Coba lagi.'],'#rvErr');return;}
      try{const d2=await loadPub(PUBM[1]);if(d2)db=norm(d2);}catch(e){}
      ui.rv={rating:0,text:'',photos:[]};toast(x.j.photosFailed?'Review terkirim, sebagian foto gagal diunggah.':'Terima kasih atas reviewmu');renderView();})
    .catch(()=>showErr(['Koneksi bermasalah. Coba lagi.'],'#rvErr'))
    .finally(()=>{ui.busy=false;if(btn)btn.disabled=false;});
}
/* admin: review customer */
const rvCust=r=>custName(r.customerId);
const maskName=n=>String(n||'').trim().split(/\s+/).filter(Boolean).map(w=>{const a=Array.from(w);if(a.length<=1)return a[0]+'*';const keep=a.length<=3?1:2;return a.slice(0,keep).join('')+'*'.repeat(Math.max(2,a.length-keep));}).join(' ')||'Customer';
const rvPubName=r=>r.pubName||maskName(custName(r.customerId));
const RVST={pending:['Menunggu persetujuan','warn'],shown:['Tampil di testimoni','ok'],hidden:['Disembunyikan','mute']};
const testiUrl=()=>location.origin+'/testimoni';
const rvBtns=r=>r.status==='pending'?'<button class="btn btn-primary sm" data-act="rv-set" data-id="'+r.id+'" data-st="shown">Setujui dan tampilkan</button><button class="btn btn-ghost sm" data-act="rv-set" data-id="'+r.id+'" data-st="hidden">Tolak</button>':r.status==='shown'?'<button class="btn btn-ghost sm" data-act="rv-set" data-id="'+r.id+'" data-st="hidden">Sembunyikan</button>':'<button class="btn btn-ghost sm" data-act="rv-set" data-id="'+r.id+'" data-st="shown">Tampilkan</button>';
function pageTestimoni(){
  const back=ui.fromAdmin?'<div class="ro-banner">Pratinjau halaman publik. <button class="linkbtn" data-act="back-admin-rv">Kembali ke aplikasi</button></div>':'';
  const L=db.reviews.filter(r=>r.status==='shown').sort((a,b)=>a.created<b.created?1:-1),avg=L.length?L.reduce((x,r)=>x+r.rating,0)/L.length:0;
  return back+'<div class="trk tm"><div class="trk-head"><span class="brand-mark">'+logoImg(84)+'</span><div class="eyebrow">@bawain_pls</div><h1>Testimoni customer</h1><p class="muted">Cerita dari customer yang sudah berbelanja di bawain_pls.</p></div>'+
  (L.length?'<section class="card pad tm-sum"><div class="rv-avg num">'+avg.toFixed(1).replace('.',',')+'</div><div>'+starsHtml(Math.round(avg))+'<div class="sub">dari '+L.length+' review</div></div></section><div class="tm-list">'+L.map(r=>'<article class="card pad"><div class="sec-head" style="margin-bottom:6px"><div><b>'+esc(rvPubName(r))+'</b><div class="sub">'+fmtDate(r.date)+'</div></div><div>'+starsHtml(r.rating)+'</div></div>'+(r.text?'<p style="margin:6px 0">'+esc(r.text)+'</p>':'')+photosHtml(r)+'</article>').join('')+'</div>':'<div class="card pad">'+empty('Belum ada testimoni','Testimoni akan tampil di sini setelah customer memberi review.','','')+'</div>')+
  '<p class="muted" style="text-align:center;font-size:12px">bawain_pls · nama customer disamarkan demi privasi</p></div>';
}
function reviewsList(){
  const all=db.reviews.slice().sort((a,b)=>a.created<b.created?1:-1);
  if(!all.length)return empty('Belum ada review','Review dari customer muncul di sini setelah paketnya terkirim.','','');
  const L=all.filter(r=>(ui.vF==='all'||r.status===ui.vF)&&(ui.vR==='all'||r.rating===+ui.vR));
  if(!L.length)return empty('Tidak ada review yang cocok','Ubah filter.','','');
  const pg=paged(L,'v');
  return '<div class="stack">'+pg.rows.map(r=>'<article class="card pad"><div class="sec-head" style="margin-bottom:6px"><div><b>'+esc(rvCust(r))+'</b> <button class="linkbtn" data-act="open-order" data-id="'+r.orderId+'">'+r.orderId+'</button><div class="sub">'+fmtDate(r.date)+' · '+r.id+' · tampil sebagai '+esc(rvPubName(r))+'</div></div><div>'+starsHtml(r.rating)+' '+pill((RVST[r.status]||RVST.hidden)[0],(RVST[r.status]||RVST.hidden)[1])+'</div></div>'+(r.text?'<p style="margin:6px 0">'+esc(r.text)+'</p>':'<p class="muted">Tanpa teks.</p>')+photosHtml(r)+'<div class="qa" style="margin-top:10px">'+((r.photos||[]).filter(okPhoto).length?'<button class="btn btn-ghost sm" data-act="rv-dl" data-id="'+r.id+'">Unduh foto ('+r.photos.filter(okPhoto).length+')</button>':'')+''+rvBtns(r)+'<button class="btn btn-ghost sm" data-act="rv-del" data-id="'+r.id+'">'+ic('trash',16)+' Hapus</button></div></article>').join('')+'</div>'+pager('v',pg);
}
function pageReviews(){
  const A=db.reviews,pend=A.filter(r=>r.status==='pending').length,sh=A.filter(r=>r.status==='shown'),avg=sh.length?sh.reduce((s,r)=>s+r.rating,0)/sh.length:0,ph=A.filter(r=>(r.photos||[]).length).length;
  const dist=[5,4,3,2,1].map(n=>[n,A.filter(r=>r.rating===n).length]),mx=Math.max(1,...dist.map(d=>d[1]));
  return pageHead('Customer','Review customer','')+
  '<section class="card pad" style="margin-bottom:14px"><div class="rv-sum"><div><div class="rv-avg num">'+(sh.length?avg.toFixed(1).replace('.',','):'—')+'</div>'+starsHtml(Math.round(avg))+'<div class="sub">'+sh.length+' review tampil di testimoni dari '+A.length+' · '+ph+' dengan foto'+(pend?' · '+pend+' menunggu persetujuan':'')+'</div></div><div class="rv-dist">'+dist.map(d=>'<div><span>'+d[0]+' ★</span><span class="bar"><i style="width:'+Math.round(d[1]/mx*100)+'%"></i></span><span class="num">'+d[1]+'</span></div>').join('')+'</div></div></section>'+
  '<div class="filters"><label class="field" for="f-vf">Status<select id="f-vf" data-bind="vF">'+[['all','Semua'],['pending','Menunggu persetujuan'],['shown','Tampil di testimoni'],['hidden','Disembunyikan']].map(x=>'<option value="'+x[0]+'" '+(ui.vF===x[0]?'selected':'')+'>'+x[1]+'</option>').join('')+'</select></label><label class="field" for="f-vr">Rating<select id="f-vr" data-bind="vR"><option value="all">Semua</option>'+[5,4,3,2,1].map(n=>'<option value="'+n+'" '+(String(ui.vR)===String(n)?'selected':'')+'>'+n+' bintang</option>').join('')+'</select></label></div><section class="card pad" style="margin-bottom:14px"><div class="h3">Halaman testimoni publik</div><p class="muted" style="margin-bottom:8px">Review baru masuk sebagai Menunggu persetujuan. Hanya yang kamu setujui tampil di halaman ini, lengkap dengan foto, bintang, dan nama customer yang disamarkan. Link-nya boleh dibagikan ke siapa saja.</p><label class="field" for="testi-url"><input id="testi-url" readonly value="'+esc(testiUrl())+'" aria-label="Link halaman testimoni"></label><div class="qa" style="margin-top:8px"><button type="button" class="btn btn-ghost sm" data-act="testi-copy">'+ic('copy',16)+' Salin link</button><button type="button" class="btn btn-ghost sm" data-act="testi-open">Lihat halaman</button></div></section><div id="list">'+reviewsList()+'</div>';
}
function modalPhoto(m){
  const r=db.reviews.find(x=>x.id===m.r),s=r&&(r.photos||[])[m.i];if(!okPhoto(s))return modalGone();
  return '<div class="modal wide" role="dialog" aria-modal="true" aria-labelledby="mt" tabindex="-1"><div class="mh"><h1 id="mt" class="mt">Foto review</h1>'+closeBtn+'</div><div class="mb"><img src="'+s+'" alt="Foto review" style="width:100%;border-radius:14px"></div></div>';
}

const PAGE={katalog:pageKatalog,catalog:pageCatalog,testimoni:pageTestimoni,dashboard:pageDashboard,customers:pageCustomers,orders:pageOrders,'new-order':pageNewOrder,payments:pagePayments,purchasing:pagePurchasing,receiving:pageReceiving,packing:pagePacking,shipping:pageShipping,finance:pageFinance,users:pageUsers,denied:pageDenied,reviews:pageReviews,track:pageTrack,trackhome:pageTrackHome};
const LIST={katalog:katalogList,catalog:catalogList,customers:customersList,orders:ordersList,payments:paymentsList,purchasing:purchasingList,receiving:receivingList,packing:packagesList,shipping:shippingList,finance:financeBody,users:usersBody,reviews:reviewsList};
function route(){
  const h=PUBT?'testimoni':PUBK?'katalog':PUB?('lacak-'+PUBM[1]):location.hash.replace('#',''),isT=h.indexOf('lacak-')===0;
  document.body.classList.toggle('cust-mode',isT||h==='testimoni'||h==='katalog');
  if(h==='katalog'){ui.page='katalog';draft=null;ui.modal=null;renderView();renderModal();window.scrollTo(0,0);return;}
  if(h==='testimoni'){ui.page='testimoni';draft=null;ui.modal=null;renderView();renderModal();window.scrollTo(0,0);return;}
  if(isT){const tk=h.slice(6),cu=db.customers.find(c=>c.token&&c.token===tk);ui.ctoken=cu?tk:null;ui.token=cu?null:tk;ui.page=cu?'trackhome':'track';draft=null;ui.modal=null;renderView();renderModal();window.scrollTo(0,0);return;}
  ui.page=PAGES[h]?h:'dashboard';if(PAGEMOD[ui.page]&&!can(PAGEMOD[ui.page],ui.page==='new-order'?2:1))ui.page='denied';
  if(ui.page!=='new-order')draft=null;else if(!draft)draft=freshDraft();
  document.body.classList.remove('drawer-open');
  renderView();renderModal();window.scrollTo(0,0);
}
function go(p){if(location.hash==='#'+p)route();else location.hash=p;}
function closeGS(){const b=$('#gres');b.hidden=true;b.innerHTML='';$('#gsearch').value='';}
function gsearchRun(v){
  const q=v.trim().toLowerCase(),box=$('#gres');
  if(!q){box.hidden=true;box.innerHTML='';return;}
  const cs=db.customers.filter(c=>(c.name+' '+c.wa+' '+c.id).toLowerCase().indexOf(q)>=0).slice(0,4);
  const os=db.orders.filter(o=>(o.id+' '+invNo(o)+' '+custName(o.customerId)+' '+o.items.map(i=>i.name).join(' ')).toLowerCase().indexOf(q)>=0).slice(0,5);
  const ps=db.payments.filter(p=>p.id.toLowerCase().indexOf(q)>=0).slice(0,3);
  const ks=db.packages.filter(k=>(k.id+' '+shipId(k)+' '+custName(k.customerId)+' '+(k.ship.tracking||'')).toLowerCase().indexOf(q)>=0).slice(0,3);
  let h='';
  if(cs.length)h+='<div class="grp">Customer</div>'+cs.map(c=>'<button class="hit" data-act="open-customer" data-id="'+c.id+'"><span>'+esc(c.name)+'</span><span class="sub">'+esc(c.wa)+'</span></button>').join('');
  if(os.length)h+='<div class="grp">Order</div>'+os.map(o=>'<button class="hit" data-act="open-order" data-id="'+o.id+'"><span>'+o.id+' · '+esc(custName(o.customerId))+'</span><span class="sub">'+fmtRp(info(o).total)+'</span></button>').join('');
  if(ps.length)h+='<div class="grp">Pembayaran</div>'+ps.map(p=>'<button class="hit" data-act="open-order" data-id="'+p.orderId+'"><span>'+p.id+' · '+esc(custName(p.customerId))+'</span><span class="sub">'+fmtRp(p.amount)+'</span></button>').join('');
  if(ks.length)h+='<div class="grp">Paket</div>'+ks.map(k=>'<button class="hit" data-act="open-pkg" data-id="'+k.id+'"><span>'+k.id+' · '+esc(custName(k.customerId))+'</span><span class="sub">'+shLabel(k.ship.status,k.ship)+'</span></button>').join('');
  box.innerHTML=h||'<div class="grp">Tidak ada hasil</div>';box.hidden=false;
}
function cardGo(k){
  const[a,b]=range(),all=a.indexOf('0000')===0;
  if(k==='customers'){go('customers');return;}
  if(k==='orders'){ui.oPay='all';ui.oType='all';ui.oQ='';ui.oFrom=all?'':a;ui.oTo=all?'':b;ui.oPage=1;go('orders');return;}
  if(k==='due'){ui.oPay='open';ui.oType='all';ui.oQ='';ui.oFrom='';ui.oTo='';ui.oPage=1;go('orders');return;}
  if(k==='payments'){ui.pQ='';ui.pMethod='all';ui.pPage=1;go('payments');return;}
  ui.uF=k;ui.uQ='';ui.uPage=1;go('purchasing');
}

document.addEventListener('click',e=>{
  const t=e.target;
  if(!t.closest('.bell-wrap')&&ui.bell){ui.bell=false;renderBell();}
  if(!t.closest('.gs-wrap')){const b=$('#gres');if(!b.hidden){b.hidden=true;}}
  if(t.closest('a[href]')&&!t.closest('[data-act="nav"]'))return;
  const el=t.closest('[data-act]');if(!el)return;
  const act=el.dataset.act,d=el.dataset;
  if(ACT_NEED[act]&&!can(ACT_NEED[act],2)){toast(NOPERM);return;}
  switch(act){
    case 'nav':e.preventDefault();if(d.page==='new-order')draft=null;ui.modal=null;go(d.page);break;
    case 'toggle-drawer':document.body.classList.toggle('drawer-open');break;
    case 'close-drawer':document.body.classList.remove('drawer-open');break;
    case 'collapse':$('#app').classList.toggle('collapsed');break;
    case 'scrim':if(t===el)closeModal();break;
    case 'close-modal':closeModal();break;
    case 'noop':break;
    case 'open-order':closeGS();ui.bell=false;renderBell();ui.modal={type:'order',id:d.id};renderModal();break;
    case 'open-customer':closeGS();ui.modal={type:'customer',id:d.id};renderModal();break;
    case 'add-customer':ui.modal={type:'custform'};renderModal();break;
    case 'edit-customer':ui.modal={type:'custform',id:d.id};renderModal();break;
    case 'order-for':{draft=freshDraft();const c=custById(d.id);if(c){draft.custText=custLabel(c);draft.custId=c.id;}ui.modal=null;go('new-order');break;}
    case 'new-order':draft=null;ui.modal=null;go('new-order');break;
    case 'pay':ui.modal={type:'pay',orderId:d.order||'',back:d.back||''};renderModal();break;
    case 'back-order':ui.modal={type:'order',id:d.id};renderModal();break;
    case 'edit-order':{const o=orderById(d.id);if(o){draft=draftFromOrder(o,false);ui.modal=null;go('new-order');}break;}
    case 'dup-order':{const o=orderById(d.id);if(o){draft=draftFromOrder(o,true);ui.modal=null;go('new-order');toast('Duplikat siap diedit. Simpan untuk membuat order baru.');}break;}
    case 'invoice':ui.modal={type:'invoice',id:d.id};renderModal();break;
    case 'copy-invoice':{const o=orderById(d.id);if(o)copyText(invoiceText(o),'Teks invoice tersalin');break;}
    case 'cancel-order':{const o=orderById(d.id);askConfirm({title:'Batalkan '+o.id+'?',body:'Order tidak lagi dihitung dalam total dan tagihan. Pembayaran yang sudah masuk tetap tercatat; catat Refund jika dana dikembalikan.',ok:'Ya, batalkan',danger:true},()=>{o.cancelled=true;hist(o,'Order dibatalkan');logEvt(o.id+' dibatalkan',o.id);saveDB();ui.modal={type:'order',id:o.id};toast('Order dibatalkan');refresh();},{type:'order',id:o.id});break;}
    case 'react-order':{const o=orderById(d.id);o.cancelled=false;hist(o,'Order diaktifkan kembali');logEvt(o.id+' diaktifkan kembali',o.id);saveDB();toast('Order aktif lagi');refresh();break;}
    case 'export-data':exportData();break;
    case 'logout':fetch('/api/logout',{method:'POST'}).finally(()=>{location.href='/login';});break;
    case 'confirm-ok':{const f=confirmFn;confirmFn=null;ui.modal=null;renderModal();if(f)f();break;}
    case 'confirm-no':ui.modal=ui.modal&&ui.modal.back?ui.modal.back:null;renderModal();break;
    case 'archive-customer':{const c=custById(d.id);c.archived=!c.archived;logEvt((c.archived?'Customer diarsipkan: ':'Customer dipulihkan: ')+c.name);saveDB();toast(c.archived?'Customer diarsipkan':'Customer dipulihkan');refresh();break;}
    case 'delete-customer':{const c=custById(d.id);if(!c)break;const os=db.orders.filter(o=>o.customerId===c.id);
      if(os.length&&!(curUser()&&curUser().role==='Super Admin')){toast(NOPERM);break;}
      const np=db.payments.filter(p=>os.some(o=>o.id===p.orderId)).length;
      askConfirm({title:'Hapus '+c.name+(os.length?' dan semua datanya?':'?'),body:os.length?c.name+' punya '+os.length+' order dan '+np+' catatan pembayaran. Semuanya ikut dihapus permanen, termasuk paket, pengiriman, dan review-nya, dan laporan keuangan ikut berubah. Tindakan ini tidak bisa dibatalkan. Kalau hanya ingin menyembunyikan, pakai Arsipkan.':'Customer belum punya order, jadi aman dihapus. Tindakan ini tidak bisa dibatalkan.',ok:os.length?'Ya, hapus semuanya':'Hapus',danger:true},()=>{os.forEach(o=>purgeOrder(o.id));db.reviews=db.reviews.filter(r=>r.customerId!==c.id);db.packages=db.packages.filter(k=>k.customerId!==c.id);db.customers=db.customers.filter(x=>x.id!==c.id);logEvt('Customer dihapus: '+c.name+(os.length?' beserta '+os.length+' order':''));saveDB();ui.modal=null;toast('Customer dihapus');refresh();},{type:'customer',id:c.id});break;}
    case 'delete-order':{const o=orderById(d.id);if(!o)break;if(!(curUser()&&curUser().role==='Super Admin')){toast(NOPERM);break;}
      const np=db.payments.filter(p=>p.orderId===o.id).length,nk=db.packages.filter(k=>k.items.some(i=>i.orderId===o.id)).length;
      askConfirm({title:'Hapus '+o.id+' permanen?',body:o.id+' ('+custName(o.customerId)+') beserta barang, '+np+' catatan pembayaran, riwayat, review, dan '+nk+' paket yang terkait akan dihapus. Laporan keuangan ikut berubah. Tindakan ini tidak bisa dibatalkan. Kalau hanya ingin membatalkan tagihan, pakai Batalkan order.',ok:'Ya, hapus permanen',danger:true},()=>{purgeOrder(o.id);logEvt(o.id+' dihapus permanen');saveDB();ui.modal=null;toast('Order dihapus');refresh();},{type:'order',id:o.id});break;}
    case 'add-item':{const at=d.after!==undefined?+d.after+1:draft.items.length;draft.items.splice(at,0,newItem(at>0?draft.items[at-1].cur:''));$('#items').innerHTML=draft.items.map(itemRow).join('');updateSum();const nf=document.querySelector('#items [data-item="name"][data-i="'+at+'"]');if(nf){nf.focus({preventScroll:true});nf.scrollIntoView({block:'center',behavior:'smooth'});}break;}
    case 'cat-folder':ui.tF=d.f;ui.tFlag='';ui.tPage=1;if(ui.page==='katalog'){ui.tQ='';const si=$('#f-tq');if(si)si.value='';}catRefresh();if(ui.page==='katalog')window.scrollTo({top:0,behavior:'smooth'});break;
    case 'pub-reload':location.reload();break;
    case 'cat-flag':ui.tFlag=d.k;ui.tF='all';ui.tQ='';ui.tPage=1;{const si=$('#f-tq');if(si)si.value='';}catRefresh();window.scrollTo({top:0,behavior:'smooth'});break;
    case 'prod-open':ui.pdv='';ui.modal={type:'katprod',id:d.id};renderModal();break;
    case 'var-view':{ui.pdv=d.v;const i=catData().items.find(x=>x.id===d.id),v=i&&vList(i).find(y=>y.id===d.v),el=$('#pd-img');if(el&&i&&v)el.innerHTML=imgTag(vImg(i,v)||catImg(i),i.name+' '+v.name);document.querySelectorAll('#modalRoot .vrow').forEach(r=>{const b=r.querySelector('.vthumb');r.classList.toggle('on',!!b&&b.dataset.v===d.v);});break;}
    case 'var-add':{const L=$('#vlist');if(!L)break;if(L.querySelectorAll('.vr').length>=40){toast('Maksimal 40 variasi per produk.');break;}const r={id:uid(),name:'',price:'',stock:true,itemId:''};L.insertAdjacentHTML('beforeend',varRow(r,null,null));const n=document.getElementById('vn-'+r.id);if(n)n.focus();break;}
    case 'var-bulk':{const L=$('#vlist'),inp=$('#ci-vbulk');if(!L||!inp)break;const have={};L.querySelectorAll('.vr').forEach(el=>{have[(document.getElementById('vn-'+el.dataset.vid).value||'').trim().toLowerCase()]=1;});
      const names=inp.value.split(/[,;\n]/).map(x=>x.trim()).filter(x=>x);let add=0,skip=0;
      names.forEach(n=>{const k=n.toLowerCase();if(have[k]||L.querySelectorAll('.vr').length>=40){skip++;return;}have[k]=1;add++;L.insertAdjacentHTML('beforeend',varRow({id:uid()+add,name:n.slice(0,60),price:'',stock:true,itemId:''},null,null));});
      inp.value='';toast(add?add+' variasi ditambahkan'+(skip?'. '+skip+' dilewati karena dobel.':''):(names.length?'Semua nama sudah ada.':'Ketik nama variasi dulu, pisahkan dengan koma.'));break;}
    case 'var-rm':{const el=document.querySelector('#vlist .vr[data-vid="'+d.v+'"]');if(el)el.remove();if(ui.catForm.vph)delete ui.catForm.vph[d.v];break;}
    case 'var-photo-clear':{ui.catForm.vph=ui.catForm.vph||{};ui.catForm.vph[d.v]='DEL';const el=document.getElementById('vi-'+d.v);if(el)el.innerHTML=ic('plus',18);break;}
    case 'cat-flag-apply':{const sv=$('#cat-flagsel').value;if(!sv){toast('Pilih label dulu.');break;}const pr=sv.split(':'),k=pr[0],on=pr[1]==='1',L=catData().items.filter(i=>ui.catSel[i.id]);if(!L.length)break;L.forEach(i=>{i[k]=on;});catPush({a:'items-flag',ids:L.map(i=>i.id),key:k,value:on});const nm=(FLAGS.find(f=>f[0]===k)||[])[1];ui.catSel={};ui.flagSel='';saveDB();toast((on?'Label '+nm+' dipasang di ':'Label '+nm+' dilepas dari ')+L.length+' produk');catRefresh();break;}
    case 'cart-open':ui.modal={type:'catcart'};renderModal();break;
    case 'cart-rm':cartAct('cart-rm',d.id);break;
    case 'row-go':{const el=document.getElementById('row-'+d.r);if(el)el.scrollBy({left:(+d.d)*Math.max(200,el.clientWidth*0.8),behavior:'smooth'});break;}
    case 'cat-import':ui.imp=null;ui.modal={type:'catimport'};renderModal();break;
    case 'cat-move':{const to=$('#cat-moveto').value;if(!to){toast('Pilih kategori tujuan dulu.');break;}const tg=to==='__none'?'':to,L=catData().items.filter(i=>ui.catSel[i.id]);if(!L.length)break;L.forEach(i=>{i.folderId=tg;});catPush({a:'items-save',items:L});ui.catSel={};ui.moveTo='';saveDB();toast(L.length+' produk dipindahkan'+(tg?' ke '+catPath(tg):' ke Lainnya'));catRefresh();break;}
    case 'cat-add':ui.catForm={photo:null};ui.modal={type:'catitem'};renderModal();break;
    case 'cat-edit':ui.catForm={photo:null};ui.modal={type:'catitem',id:d.id};renderModal();break;
    case 'cat-photo-clear':catFormKeep();ui.catForm.photo='DEL';renderModal();break;
    case 'cat-stock':{const it=catData().items.find(x=>x.id===d.id);if(!it)break;it.stock=!it.stock;catPush({a:'item-save',item:it,photo:null,photoDel:false});saveDB();toast(it.stock?'Ditandai tersedia':'Ditandai habis');catRefresh();break;}
    case 'cat-del':{const it=catData().items.find(x=>x.id===d.id);if(!it)break;askConfirm({title:'Hapus '+it.name+'?',body:'Produk dihapus dari katalog. Order yang sudah dibuat tidak terpengaruh.',ok:'Hapus',danger:true},()=>{const C=catData();C.items=C.items.filter(x=>x.id!==it.id);delete ui.catSel[it.id];catPush({a:'item-del',id:it.id});saveDB();ui.modal=null;toast('Produk dihapus');refresh();},{type:'catitem',id:it.id});break;}
    case 'cat-folders':ui.modal={type:'catfold'};renderModal();break;
    case 'cat-fsave':saveFolder(d.id);break;
    case 'cat-fdel':{const f=catFolder(d.id);if(!f)break;if(catKids(f.id).length){showErr(['Kategori ini masih punya sub-kategori. Hapus atau pindahkan sub-kategorinya dulu.'],'#foldErr');break;}const n=catData().items.filter(i=>i.folderId===f.id).length;askConfirm({title:'Hapus kategori '+f.name+'?',body:n?n+' produk di kategori ini tidak ikut dihapus. Produknya pindah ke Lainnya.':'Kategori ini kosong.',ok:'Hapus kategori',danger:true},()=>{const C=catData();C.folders=C.folders.filter(x=>x.id!==f.id);C.items.forEach(i=>{if(i.folderId===f.id)i.folderId='';});if(ui.tF===f.id)ui.tF='all';catPush({a:'folder-del',id:f.id});saveDB();ui.modal={type:'catfold'};renderModal();toast('Kategori dihapus');refresh();},{type:'catfold'});break;}
    case 'cat-clear':ui.catSel={};catRefresh();break;
    case 'cat-order':{const L=catData().items.filter(i=>ui.catSel[i.id]);if(!L.length)break;draft=freshDraft();draft.items=L.map(i=>Object.assign(newItem('IDR'),{name:i.name,variant:i.variant||'',link:i.link||'',rmb:i.price,qty:1}));ui.catSel={};location.hash='new-order';if(ui.page==='new-order'){renderView();}break;}
    case 'cat-copy':copyText(catUrl(),'Link katalog tersalin');break;
    case 'cat-open':ui.fromAdmin=true;ui.modal=null;location.hash='katalog';break;
    case 'back-admin-cat':ui.fromAdmin=false;location.hash='catalog';break;
    case 'cart-inc':cartAct('cart-inc',d.id);break;
    case 'cart-send':if(!cartItems().length)break;ui.modal={type:'catsend'};renderModal();break;
    case 'req-open':ui.modal={type:'catreq'};renderModal();break;
    case 'req-reject':reqSet(d.id,'ditolak');saveDB();renderModal();refresh();break;
    case 'req-reopen':reqSet(d.id,'baru','');saveDB();renderModal();refresh();break;
    case 'req-make':{const r=db.catReq.find(x=>x.id===d.id);if(!r)break;
      let c=db.customers.find(x=>digits(x.wa)===digits(r.wa));
      if(!c){c={id:newCustId(),created:todayISO(),archived:false,name:r.name,wa:digits(r.wa),city:'',address:r.address||'',note:'',social:null};db.customers.push(c);logEvt('Customer baru dari katalog: '+c.name);saveDB();}
      draft=freshDraft();draft.custId=c.id;draft.custText=custLabel(c);draft.fromReq=r.id;
      draft.items=r.items.map(i=>Object.assign(newItem('IDR'),{name:i.name,variant:i.variant||'',rmb:i.price,qty:i.qty}));
      ui.modal=null;location.hash='new-order';if(ui.page==='new-order'){renderModal();renderView();}break;}
    case 'cart-dec':cartAct('cart-dec',d.id);break;
    case 'all-cur':if(draft){draft.items.forEach(i=>{i.cur=d.cur==='IDR'?'IDR':'CNY';});$('#items').innerHTML=draft.items.map(itemRow).join('');updateSum();toast(d.cur==='IDR'?'Semua barang diatur ke harga Rupiah':'Semua barang diatur ke harga Yuan');}break;
    case 'rm-item':if(draft.items.length>1){draft.items.splice(+d.i,1);$('#items').innerHTML=draft.items.map(itemRow).join('');updateSum();}break;
    case 'cancel-form':{const id=draft&&draft.id;draft=null;ui.modal=id?{type:'order',id}:null;go('orders');break;}
    case 'set-type':if(draft&&!draft.id){draft.type=d.v;if(d.v==='titip'&&draft.noWeight){draft.noWeight=false;draft.wmode='order';draft.wbatch=true;}renderView();}break;
    case 'set-wm':if(draft){const v=d.v;if(v==='none'&&draft.type==='titip')break;draft.noWeight=v==='none';draft.wmode=v==='none'?'item':'order';draft.wbatch=v==='batch';if(v==='none')draft.items.forEach(i=>{i.vol=false;});renderView();}break;
    case 'inv-view':ui.invView=d.v;renderModal();break;
    case 'inv-img':{const o=orderById(d.id);if(o)exportInvoice(o,d.f);break;}
    case 'cust-link-new':{const c=custById(d.id);if(!c)break;c.token=tok32();logEvt('Link pelacakan dibuat untuk '+c.name);saveDB();renderModal();toast('Link dibuat');break;}
    case 'cust-link-copy':{const c=custById(d.id);if(c&&c.token)copyText(custTrackUrl(c),'Link tersalin');break;}
    case 'cust-link-reset':{const c=custById(d.id);if(!c)break;askConfirm({title:'Buat ulang link?',body:'Link lama langsung tidak berlaku. Kirim link baru ke '+c.name+'.',ok:'Buat ulang',danger:true},()=>{c.token=tok32();logEvt('Link pelacakan dibuat ulang untuk '+c.name);saveDB();ui.modal={type:'customer',id:c.id};renderModal();toast('Link baru dibuat');});break;}
    case 'cust-link-open':{const c=custById(d.id);if(!c||!c.token)break;ui.fromAdmin=true;ui.modal=null;ui.rv={rating:0,text:'',photos:[]};location.hash='lacak-'+c.token;break;}
    case 'trk-open':{const o=orderById(d.oid);if(!o)break;ui.token=ensureToken(o);ui.page='track';ui.rv={rating:0,text:'',photos:[]};renderView();window.scrollTo(0,0);break;}
    case 'trk-home':ui.token=null;ui.page='trackhome';renderView();window.scrollTo(0,0);break;
    case 'track-link':ui.modal={type:'tracklink',id:d.id};renderModal();break;
    case 'copy-track':{const o=orderById(d.id);if(o)copyText(trackUrl(o),'Link pelacakan tersalin');break;}
    case 'open-track':{const o=orderById(d.id);if(!o)break;ui.fromAdmin=true;ui.modal=null;ui.rv={rating:0,text:'',photos:[]};location.hash='lacak-'+ensureToken(o);break;}
    case 'back-admin':ui.fromAdmin=false;location.hash='orders';break;
    case 'rv-star':ui.rv.rating=+d.v;document.querySelectorAll('.star').forEach((b,i)=>{b.classList.toggle('on',i<ui.rv.rating);b.setAttribute('aria-pressed',String(i<ui.rv.rating));});break;
    case 'rv-rm':ui.rv.photos.splice(+d.i,1);$('#rvPrev').innerHTML=rvPrevHtml();break;
    case 'photo-open':ui.modal={type:'photo',r:d.r,i:+d.i};renderModal();break;
    case 'rv-dl':downloadReviewPhotos(d.id);break;
    case 'rv-set':{const r=db.reviews.find(x=>x.id===d.id);if(!r||!RVST[d.st])break;r.status=d.st;logEvt('Review '+r.id+(d.st==='shown'?' disetujui dan tampil di testimoni':d.st==='hidden'?' disembunyikan':' menunggu'));saveDB();toast(d.st==='shown'?'Review tampil di halaman testimoni':'Review disembunyikan');refresh();break;}
    case 'testi-copy':copyText(testiUrl(),'Link testimoni tersalin');break;
    case 'testi-open':ui.fromAdmin=true;ui.modal=null;location.hash='testimoni';break;
    case 'back-admin-rv':ui.fromAdmin=false;location.hash='reviews';break;
    case 'rv-del':{const r=db.reviews.find(x=>x.id===d.id);if(!r)break;askConfirm({title:'Hapus review '+r.id+'?',body:'Review dari '+rvCust(r)+' akan dihapus permanen.',ok:'Hapus',danger:true},()=>{db.reviews=db.reviews.filter(x=>x.id!==r.id);logEvt('Review dihapus: '+r.id);saveDB();toast('Review dihapus');refresh();});break;}
    case 'profile':ui.modal={type:'profile'};renderModal();break;
    case 'photo-clear':setMyPhoto('');break;
    case 'usr-tab':ui.aTab=d.v;ui.aPage=1;renderView();break;
    case 'add-user':ui.modal={type:'user'};renderModal();break;
    case 'edit-user':ui.modal={type:'user',id:d.id};renderModal();break;
    case 'toggle-user':{const u=db.users.find(x=>x.id===d.id);if(!u)break;if(u.active&&u.role==='Super Admin'&&activeSA().length<=1){toast('Harus ada minimal satu Super Admin yang aktif.');break;}if(u.active&&curUser()&&u.id===curUser().id){toast('Akun yang sedang dipakai tidak bisa dinonaktifkan.');break;}u.active=!u.active;logEvt('Pengguna '+(u.active?'diaktifkan: ':'dinonaktifkan: ')+u.name);saveDB();toast(u.active?'Pengguna diaktifkan':'Pengguna dinonaktifkan');refresh();break;}
    case 'reset-perms':askConfirm({title:'Kembalikan hak akses ke bawaan?',body:'Semua pengaturan hak akses Admin Indonesia dan Admin China kembali ke nilai awal.',ok:'Kembalikan',danger:false},()=>{db.perms=defPerms();logEvt('Hak akses dikembalikan ke bawaan');saveDB();toast('Hak akses dikembalikan');buildShell();refresh();});break;
    case 'fin-tab':ui.fTab=d.v;ui.fPage=1;renderView();break;
    case 'add-led':ui.modal={type:'ledger'};renderModal();break;
    case 'del-led':{const e=db.ledger.find(x=>x.id===d.id);if(!e)break;askConfirm({title:'Hapus '+e.id+'?',body:e.cat+' '+fmtRp(e.amount)+' tanggal '+fmtDate(e.date)+' akan dihapus dari laporan. Tindakan ini tidak bisa dibatalkan.',ok:'Hapus',danger:true},()=>{db.ledger=db.ledger.filter(x=>x.id!==e.id);logEvt('Transaksi dihapus: '+e.id);saveDB();toast('Transaksi dihapus');refresh();});break;}
    case 'copy-csv':copyText(finCsv(),'CSV laporan tersalin. Tempel ke Excel atau Google Sheets.');break;
    case 'rcv-filter':ui.rF=d.v;ui.rPage=1;renderView();break;
    case 'recv-save':{const o=orderById(d.o),it=o&&o.items.find(x=>x.id===d.i);if(!it)break;const rv=$('#rq-'+it.id).value.trim(),r=Number(rv);if(rv===''||!Number.isInteger(r)||r<0||r>it.qty){toast('Qty diterima harus bilangan bulat 0 sampai '+it.qty);break;}const pk=packedQty(o.id,it.id);if(r<pk){toast('Sudah ada '+pk+' pcs di paket. Hapus paketnya dulu untuk mengurangi.');break;}saveReceive(o,it,r,$('#rc-'+it.id).value);break;}
    case 'weigh-save':{const o=orderById(d.id);if(!o||o.cancelled||o.wmode!=='order'||o.wbatch||o.noWeight)break;const el=$('#wg-in'),g=Math.round(num(el?el.value:'')*1000);if(!(g>0)){toast('Isi berat total dalam kg, lebih dari 0.');break;}if(g>500000){toast('Berat terlalu besar. Cek lagi angkanya.');break;}const before=totals(o).total;o.weighG=g;o.weighAt=new Date().toISOString();const after=totals(o).total;hist(o,'Ditimbang di Indonesia: '+fmtW(g)+' (total '+fmtRp(before)+' menjadi '+fmtRp(after)+')');logEvt(o.id+' ditimbang '+fmtW(g),o.id);saveDB();toast('Berat tersimpan. Invoice akhir diperbarui.');renderModal();refresh();break;}
    case 'make-pkg':{const sel=[];let bad='';document.querySelectorAll('input[data-pk]:checked').forEach(c=>{const p=c.dataset.pk.split('|'),o=orderById(p[0]),it=o&&o.items.find(x=>x.id===p[1]);if(!it)return;const av=(it.recv||0)-packedQty(o.id,it.id),qv=$('#pq-'+it.id).value.trim(),q=Number(qv);if(qv===''||!Number.isInteger(q)||q<1||q>av){bad='Qty '+it.name+' harus bilangan bulat 1 sampai '+av+'.';return;}sel.push({o,it,q});});
      if(bad){toast(bad);break;}if(!sel.length){toast('Pilih minimal satu barang.');break;}if(sel.some(s=>s.o.customerId!==sel[0].o.customerId)){toast('Satu paket hanya untuk satu customer.');break;}
      {const un=[...new Set(sel.filter(x=>x.o.wmode==='order'&&!x.o.wbatch&&!x.o.noWeight&&!((+x.o.weighG||0)>0)).map(x=>x.o.id))];if(un.length){toast('Timbang dulu '+un.join(', ')+' di detail order sebelum packing.');break;}}
      const wts={};for(const oid of [...new Set(sel.filter(x=>isBatchOrd(x.o)).map(x=>x.o.id))]){const el=$('#pw-'+oid),raw=el?el.value.trim():'';if(raw==='')continue;const g=Math.round(num(raw)*1000);if(!(g>0)||g>500000){bad='Berat '+oid+' tidak valid. Isi dalam kg, mis. 1,25.';break;}wts[oid]=g;}
      if(bad){toast(bad);break;}
      const miss=[...new Set(sel.filter(x=>isBatchOrd(x.o)&&!wts[x.o.id]).map(x=>x.o.id))];
      ui.pkW={};createPkg(sel,wts);if(miss.length)toast('Paket dibuat. Berat '+miss.join(', ')+' belum diisi, isi di detail paket.');break;}
    case 'pk-cust':ui.pkCust=d.id;ui.pkW={};{const el=$('#readybox');if(el)el.innerHTML=readyPanel();}break;
    case 'pk-back':ui.pkCust='';ui.pkW={};{const el=$('#readybox');if(el)el.innerHTML=readyPanel();}break;
    case 'pk-all':{const bs=[...document.querySelectorAll('#readybox input[data-pk]')],on=bs.some(x=>!x.checked);bs.forEach(x=>{x.checked=on;});const el=$('#pkw');if(el)el.innerHTML=pkWeights();break;}
    case 'add-pfee':{const k=pkgById(d.id);if(!k)break;const lb=$('#pf-label').value.trim(),av=$('#pf-amt').value.trim(),am=Number(av),od=$('#pf-ord').value;if(!lb){toast('Isi keterangan biaya packing.');break;}if(av===''||!Number.isInteger(am)||am<=0){toast('Biaya packing harus bilangan bulat lebih dari 0.');break;}const o=orderById(od);if(!o)break;const before=totals(o).total;k.fees.push({id:'pf'+Date.now().toString(36),orderId:od,label:lb,amount:am});pkgHist(k,'Biaya packing: '+lb+' '+fmtRp(am));hist(o,'Biaya packing '+lb+' '+fmtRp(am)+' (total '+fmtRp(before)+' menjadi '+fmtRp(totals(o).total)+')');logEvt(o.id+' · biaya packing '+fmtRp(am),o.id);saveDB();toast('Biaya packing ditambahkan ke '+o.id);refresh();break;}
    case 'rm-pfee':{const k=pkgById(d.k),f=k&&k.fees.find(x=>x.id===d.f);if(!f)break;const o=orderById(f.orderId);k.fees=k.fees.filter(x=>x.id!==f.id);pkgHist(k,'Biaya packing dihapus: '+f.label);if(o)hist(o,'Biaya packing '+f.label+' dihapus');saveDB();toast('Biaya packing dihapus');refresh();break;}
    case 'copy-ckout':{const k=pkgById(d.id);if(!k)break;const s=k.ship,c=custById(k.customerId),dv=delivOf(s),nm=c?c.name:'';
      if(dv==='pickup'){if(!s.pickup){toast('Simpan lokasi dan jam pengambilan dulu.');break;}copyText('Halo '+nm+', paket '+k.id+' sudah siap diambil.\nLokasi dan jam: '+s.pickup+'\n\nMohon kabari sebelum datang ya. Terima kasih, bawain_pls.','Pesan untuk customer tersalin');break;}
      if(!s.courier){toast('Simpan nama kurir dulu.');break;}
      if(dv==='courier'&&!s.checkoutUrl){toast('Simpan link checkout dulu.');break;}
      copyText('Halo '+nm+', paket '+k.id+' sudah siap diantar ke alamatmu lewat '+s.courier+'.'+(s.checkoutUrl?' Silakan lanjutkan lewat link ini:\n'+s.checkoutUrl:'')+'\n\nTerima kasih, bawain_pls.','Pesan untuk customer tersalin');break;}
    case 'open-pkg':ui.modal={type:'pkg',id:d.id};renderModal();break;
    case 'open-ship':ui.modal={type:'ship',id:d.id};renderModal();break;
    case 'del-pkg':{const k=pkgById(d.id);if(!k||k.ship.status!=='waiting')break;askConfirm({title:'Hapus '+k.id+'?',body:'Barang di dalam paket kembali tersedia untuk dipacking.',ok:'Hapus paket',danger:true},()=>{db.packages=db.packages.filter(x=>x.id!==k.id);k.items.forEach(x=>{const o=orderById(x.orderId);if(o)hist(o,'Paket '+k.id+' dihapus');});logEvt('Paket dihapus: '+k.id);saveDB();toast('Paket dihapus');refresh();},{type:'pkg',id:k.id});break;}
    case 'card':cardGo(d.k);break;
    case 'pur-filter':ui.uF=d.v;ui.uPage=1;renderView();break;
    case 'reset-orders':ui.oQ='';ui.oPay='all';ui.oType='all';ui.oSort='new';ui.oFrom='';ui.oTo='';ui.oPage=1;renderView();break;
    case 'csv-orders':copyText(ordersCsv(),'CSV tersalin. Tempel ke Excel atau Google Sheets.');break;
    case 'pg':ui[d.k+'Page']+=+d.d;refreshList();break;
    case 'bell':ui.bell=!ui.bell;if(ui.bell)db.seen=new Date().toISOString();renderBell();if(ui.bell)saveDB();break;
    case 'settings':ui.modal={type:'settings'};renderModal();break;
    case 'fill-due':{const o=orderById($('#pf-order').value);if(o){$('#pf-amount').value=Math.max(info(o).due,0);$('#pf-type').value='Pelunasan';}break;}
    case 'clear-data':askConfirm({title:'Hapus semua data?',body:'Semua customer, order, dan pembayaran di browser ini akan dihapus. Kurs dan pengaturan tetap tersimpan.',ok:'Hapus semua',danger:true},()=>{const us=db.users,pm=db.perms,me=db.me;db=emptyDB(db.settings);db.users=us;db.perms=pm;db.me=me;norm(db);saveDB();toast('Data dikosongkan. Siap dipakai dari awal.');refresh();},ui.modal&&ui.modal.type==='settings'?{type:'settings'}:null);break;
    case 'restore-demo':askConfirm({title:'Muat data contoh?',body:'Data saat ini akan diganti dengan data contoh.',ok:'Muat data contoh',danger:false},()=>{const s=db.settings,us=db.users,pm=db.perms,me=db.me;db=seed();db.settings=s;db.users=us;db.perms=pm;db.me=me;saveDB();toast('Data contoh dimuat');refresh();},{type:'settings'});break;
  }
});
function onField(e){
  const t=e.target;if(!t||!t.dataset)return;const d=t.dataset;
  if(t.id==='sh-deliv'){const v=t.value,sh=(id,on)=>{const el=document.getElementById(id);if(el)el.hidden=!on;};sh('dv-courier',v==='courier');sh('dv-other',v==='other');sh('dv-link',v!=='pickup');sh('dv-pickup',v==='pickup');const st=document.getElementById('sh-status');if(st)Array.from(st.options).forEach(o=>{o.textContent=shLabel(o.value,{deliv:v});});return;}
  if(t.id&&t.id.indexOf('im-')===0&&ui.imp&&ui.modal&&ui.modal.type==='catimport'){ui.imp[t.id.slice(3)]=t.type==='checkbox'?t.checked:t.value;if(t.id==='im-mode'){renderModal();const m=$('#im-mode');if(m)m.focus();return;}const pv=$('#im-prev');if(pv)pv.innerHTML=impPrevHtml();return;}
  if(t.id==='cat-moveto'){ui.moveTo=t.value;return;}
  if(t.id==='cat-flagsel'){ui.flagSel=t.value;return;}
  if(d.bind==='tSort'){ui.tSort=t.value;ui.tPage=1;refreshList();const sf=$('#f-tsort');if(sf&&ui.page==='katalog')sf.focus({preventScroll:true});return;}
  if(d.bind==='tQ'){ui.tQ=t.value;ui.tPage=1;if(ui.page==='katalog'){const c=$('#catchips');if(c)c.innerHTML=catSide();}refreshList();return;}
  if(e.type==='change'&&t.id==='sf-import'){importData(t.files&&t.files[0]);t.value='';return;}
  if(d.pkwo){ui.pkW=ui.pkW||{};ui.pkW[d.pkwo]=t.value;return;}
  if(e.type==='change'&&d.pk!==undefined){const el=$('#pkw');if(el)el.innerHTML=pkWeights();return;}
  if(e.type==='change'&&(d.bind||d.draft||d.item))return;
  if(e.type==='input'&&'rvtext' in d){ui.rv.text=t.value;return;}
  if(e.type==='change'&&t.id==='ci-photo'){const f=t.files&&t.files[0];t.value='';if(f)catResize(f,640).then(u=>{catFormKeep();ui.catForm.photo=u;renderModal();}).catch(er=>toast(er.message));return;}
  if(e.type==='change'&&'vfile' in d){const f=t.files&&t.files[0],id=d.vfile;t.value='';if(f)catResize(f,480).then(u=>{ui.catForm.vph=ui.catForm.vph||{};ui.catForm.vph[id]=u;const el=document.getElementById('vi-'+id);if(el)el.innerHTML='<img src="'+esc(u)+'" alt="Foto variasi">';}).catch(er=>toast(er.message));return;}
  if(e.type==='change'&&'catsel' in d){ui.catSel[d.catsel]=t.checked;if(!t.checked)delete ui.catSel[d.catsel];const c=t.closest('.cat-card');if(c)c.classList.toggle('sel',t.checked);const b=$('#catbar');if(b)b.innerHTML=catBar();return;}
  if(e.type==='change'&&t.id==='pr-photo'){const f=t.files&&t.files[0];t.value='';if(f)avatarShrink(f).then(setMyPhoto).catch(er=>toast(er.message));return;}
  if(e.type==='change'&&'rvphoto' in d){addReviewPhotos(t.files);t.value='';return;}
  if(e.type==='change'&&(d.status||d.actual)&&!can('purchasing',2)){toast(NOPERM);refresh();return;}
  if(e.type==='change'&&(d.pkw||d.pks)&&!can('packing',2)){toast(NOPERM);refresh();return;}
  if(e.type==='change'&&d.perm){if(!can('users',2)){toast(NOPERM);refresh();return;}const p=d.perm.split('|');db.perms[p[0]]=db.perms[p[0]]||{};db.perms[p[0]][p[1]]=+t.value;logEvt('Hak akses '+p[0]+' · '+p[1]+': '+LVL[+t.value]);saveDB();toast('Hak akses disimpan');buildShell();return;}
  if(t.id==='pr-as'){switchUser(t.value);return;}
  if(d.bind==='pkQ'){ui.pkQ=t.value;const el=$('#readybox');if(el)el.innerHTML=readyPanel();return;}
  if(d.bind){const k=d.bind;ui[k]=t.type==='checkbox'?t.checked:t.value;ui[k.charAt(0)+'Page']=1;if(k==='period'||k==='from'||k==='to')renderView();else refreshList();return;}
  if(d.draft&&draft){draft[d.draft]=(t.getAttribute('inputmode')==='decimal'?t.value.replace(/,/g,'.'):t.value);if(d.draft==='custText')matchCust();if(d.draft==='rate'||d.draft==='volDiv'){const el=$('#items');if(el)el.innerHTML=draft.items.map(itemRow).join('');}updateSum();return;}
  if(d.item&&draft){const i=+d.i;draft.items[i][d.item]=t.type==='checkbox'?t.checked:(t.getAttribute('inputmode')==='decimal'?t.value.replace(/,/g,'.'):t.value);if(d.item==='vol'||d.item==='cur'){$('#items').innerHTML=draft.items.map(itemRow).join('');updateSum();return;}updateSum();const s=document.querySelector('[data-sub="'+i+'"]');if(s)s.textContent=draft.type==='titip'?fmtW(num(draft.items[i].qty)*num(draft.items[i].grams)):lineTxt(draft.items[i],draft.rate);
    {const it=draft.items[i],rp=document.querySelector('[data-rp="'+i+'"]'),v=document.querySelector('[data-val="'+i+'"]');if(rp)rp.textContent=fmtRp(unitRp(it,draft.rate));if(v)v.textContent=lineTxt(it,draft.rate);const vk=document.querySelector('[data-vk="'+i+'"]');if(vk)vk.textContent=volTxt(it);}return;}
  if(t.id==='pf-opt'){const o=(db.settings.packOpts||[])[+t.value];if(o){$('#pf-label').value=o.name;$('#pf-amt').value=o.price;}return;}
  if(t.id==='sh-method'){const cur=$('#sh-status').value,fl=flowOf(t.value);$('#sh-status').innerHTML=optHtml(fl,fl.indexOf(cur)>=0?cur:'waiting');return;}
  if(e.type==='change'&&d.pkw){const k=pkgById(d.pkw),w=Math.round(num(t.value));if(k){const er=pkgChk(k,k.status,w);if(er.length){toast(er[0]);refresh();return;}if(w!==(k.grams||0)){k.grams=w;pkgHist(k,'Berat paket '+fmtW(w));saveDB();toast('Berat disimpan');}refresh();}return;}
  if(e.type==='change'&&d.pks){const k=pkgById(d.pks);if(k)setPkgStatus(k,t.value);return;}
  if(e.type==='change'&&d.status){const p=d.status.split('|');setItemStatus(p[0],p[1],t.value);return;}
  if(e.type==='change'&&d.actual){const p=d.actual.split('|'),o=orderById(p[0]),it=o&&o.items.find(x=>x.id===p[1]);if(it){it.actual=t.value===''?null:num(t.value);hist(o,it.name+': harga beli aktual '+(it.actual==null?'dihapus':(isIdr(it)?fmtRp(it.actual):fmtY(it.actual))));saveDB();toast('Harga beli aktual disimpan');}return;}
  if(t.id==='pf-order'){const o=orderById(t.value);$('#payInfo').innerHTML=payInfoHtml(o);return;}
  if(t.id==='gsearch')gsearchRun(t.value);
}
document.addEventListener('input',onField);
document.addEventListener('change',onField);
document.addEventListener('submit',e=>{
  e.preventDefault();const id=e.target.id;
  if(FORM_NEED[id]&&!can(FORM_NEED[id],2)){toast(NOPERM);return;}
  if(id==='orderForm')saveOrder();else if(id==='custForm')saveCustomer();else if(id==='payForm')savePayment();else if(id==='setForm')saveSettings();else if(id==='catForm')saveCatItem();else if(id==='foldForm')foldSubmit();else if(id==='impForm')runImport();else if(id==='sendForm')sendCart();else if(id==='ledForm')saveLedger();else if(id==='userForm')saveUser();else if(id==='reviewForm')saveReview();else if(id==='profileForm')saveProfile();else if(id==='pkgForm')savePkg();else if(id==='shipForm')saveShip();
});
document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&(e.key==='k'||e.key==='K')){const g=$('#gsearch');if(g&&!ui.modal&&ui.page!=='track'&&ui.page!=='trackhome'){e.preventDefault();document.body.classList.remove('drawer-open');g.focus();g.select();}return;}
  if(e.key!=='Escape')return;
  if(ui.modal){closeModal();return;}
  if(ui.bell){ui.bell=false;renderBell();return;}
  document.body.classList.remove('drawer-open');
});
window.addEventListener('hashchange',route);

/* ---------- koneksi ke server ---------- */
const BM=window.BMap;
const PUBM=/^\/lacak\/([0-9a-f]{32})\/?$/.exec(location.pathname);
const PUBT=/^\/testimoni\/?$/.test(location.pathname);
const PUBK=/^\/katalog\/?$/.test(location.pathname);
const PUB=!!PUBM||PUBT||PUBK;
let CATQ=Promise.resolve();
const CATERR={
load:'Katalog belum bisa dimuat dari server, jadi daftar di bawah kosong dan produk baru tidak akan tersimpan. Buka Supabase > SQL Editor, jalankan file 13-katalog-lengkap.sql, lalu muat ulang halaman ini. Produk yang sudah kamu unggah sebelumnya biasanya masih tersimpan di database dan akan muncul lagi.',
save:'Perubahan katalog terakhir gagal disimpan ke server dan dibatalkan. Buka Supabase > SQL Editor, jalankan file 13-katalog-lengkap.sql (atau 00-cek-status.sql untuk melihat SQL mana yang belum), lalu coba lagi.',
sql12:'SQL 12 belum dijalankan di Supabase, jadi kategori bertingkat belum aktif dan kategori baru belum bisa disimpan. Jalankan file 13-katalog-lengkap.sql di Supabase > SQL Editor. Produk yang sudah ada tetap tampil.',
sql13:'SQL 13 belum dijalankan di Supabase. Produk dan kategori dasar tetap tampil, tetapi variasi produk, foto variasi, dan label Trend, Promo, Recommended belum bisa disimpan. Jalankan file 13-katalog-lengkap.sql di Supabase > SQL Editor, lalu muat ulang halaman ini.'};
const catWarn=w=>w==='sql13'?CATERR.sql13:w==='sql12'?CATERR.sql12:'';
async function reloadCatalog(){try{const x=await apiJson('/api/katalog-admin');if(x.r.ok&&x.j.catalog){db.catalog=x.j.catalog;if(x.j.requests)db.catReq=x.j.requests;if(x.j.warn)ui.catErr=catWarn(x.j.warn);if(ui.page==='catalog')renderView();}}catch(e){}}
const catDet=x=>x&&x.j&&x.j.detail?' Detail teknis: '+x.j.detail:'';
function catFail(x){if(x&&x.r.status===409&&x.j.error){ui.catErr=x.j.error;ui.catErrKind='';}else{ui.catErr=CATERR.save+catDet(x);ui.catErrKind='save';}}
function catOk(){if(ui.catErrKind==='save'){ui.catErr='';ui.catErrKind='';}}
const catPost=b=>apiJson('/api/katalog-admin',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)});
function catPush(a){
  if(PUB)return;
  if(a.a==='items-save'){
    const mp=x=>({id:x.id,folderId:x.folderId||'',name:x.name,variant:x.variant||'',desc:x.desc||'',price:x.price,stock:!!x.stock,active:!!x.active,link:x.link||''});
    for(let k=0;k<a.items.length;k+=100){const chunk=a.items.slice(k,k+100).map(mp);
      CATQ=CATQ.then(()=>catPost({a:'items-save',items:chunk})).then(x=>{
        if(!x.r.ok){catFail(x);toast('Produk belum tersimpan: '+(x.j.error||'coba lagi'));return reloadCatalog();}
        catOk();
      }).catch(()=>{toast('Koneksi bermasalah. Produk belum tersimpan.');});}
    return;
  }
  if(a.a==='items-flag'){
    CATQ=CATQ.then(()=>catPost({a:'items-flag',ids:a.ids,key:a.key,value:!!a.value})).then(x=>{
      if(!x.r.ok){catFail(x);toast('Label belum tersimpan: '+(x.j.error||'coba lagi'));return reloadCatalog();}
      catOk();
    }).catch(()=>{toast('Koneksi bermasalah. Label belum tersimpan.');});
    return;
  }
  const it=a.item,body={a:a.a};
  if(a.a==='item-save'){body.item={id:it.id,folderId:it.folderId||'',name:it.name,variant:it.variant||'',desc:it.desc||'',price:it.price,stock:!!it.stock,active:!!it.active,link:it.link||'',promo:!!it.promo,trend:!!it.trend,rec:!!it.rec,vlabel:it.vlabel||'',vars:(it.vars||[]).map(v=>({id:v.id,name:v.name,price:v.price==null?null:v.price,stock:!!v.stock}))};if(a.photo)body.photo=a.photo;if(a.photoDel)body.photoDel=true;}
  else if(a.a==='folder-save'){body.folder=a.folder;body.pos=a.pos;}
  else if(a.a==='req-status'){body.id=a.id;body.status=a.status;body.orderId=a.orderId||'';}
  else body.id=a.id;
  CATQ=CATQ.then(()=>catPost(body)).then(async x=>{
    if(!x.r.ok){catFail(x);toast('Katalog belum tersimpan: '+(x.j.error||'coba lagi'));return reloadCatalog();}
    catOk();
    if(a.a==='item-save'&&a.photo&&it){it.photo='';it.pv=x.j.pv||Date.now();if(ui.page==='catalog')refreshList();}
    if(a.a==='item-save'&&it){
      /* foto variasi dikirim satu per satu setelah produknya tersimpan */
      const jobs=Object.keys(a.vphotos||{}).map(id=>({id,photo:a.vphotos[id]})).concat((a.vphotoDel||[]).map(id=>({id,del:true})));
      for(const j of jobs){
        const v=(it.vars||[]).find(y=>y.id===j.id);if(!v)continue;
        const r=await catPost(j.del?{a:'var-photo',itemId:it.id,varId:j.id,del:true}:{a:'var-photo',itemId:it.id,varId:j.id,photo:j.photo});
        if(!r.r.ok){catFail(r);toast('Foto variasi "'+v.name+'" belum tersimpan: '+(r.j.error||'coba lagi'));continue;}
        v.photo='';v.pv=r.j.pv||0;
      }
      if(jobs.length&&ui.page==='catalog')refreshList();
    }
  }).catch(()=>{toast('Koneksi bermasalah. Katalog belum tersimpan.');});
}
const genToken=()=>{const a=new Uint8Array(16);crypto.getRandomValues(a);return Array.from(a).map(x=>x.toString(16).padStart(2,'0')).join('');};
const SYNC={last:null,busy:false,dirty:false,timer:null,status:'sync',fails:0};
function cloudMark(){const el=document.getElementById('cloudState');if(!el)return;const T={ok:'Tersimpan di server',sync:'Menyimpan...',err:'Gagal menyimpan, dicoba lagi'};el.textContent=T[SYNC.status]||T.ok;el.dataset.s=SYNC.status;}
function cloudSet(s){SYNC.status=s;cloudMark();}
async function apiJson(url,opt){
  const r=await fetch(url,Object.assign({cache:'no-store',credentials:'same-origin'},opt||{}));
  if(r.status===401&&!PUB){location.href='/login';throw new Error('login');}
  let j={};try{j=await r.json();}catch(e){}
  return{r,j};
}
async function loadPub(tok){const x=await apiJson('/api/track/'+tok);if(!x.r.ok)return null;if(x.j.track)return BM.fromTracking(x.j.track,tok);if(x.j.multi)return BM.fromTrackingMulti(x.j.multi,tok);return null;}
async function loadState(){
  const x=await apiJson('/api/state');
  if(!x.r.ok){const e=new Error(x.j.error||'Gagal memuat data');e.status=x.r.status;throw e;}
  const d=norm(BM.fromRows(x.j.rows));
  d.catalog={folders:[],items:[]};d.catReq=[];
  try{const c=await apiJson('/api/katalog-admin');if(c.r.ok&&c.j.catalog){d.catalog=c.j.catalog;d.catReq=c.j.requests||[];ui.catErr=catWarn(c.j.warn);}else if(c.r.status!==403){ui.catErr=CATERR.load+catDet(c);}}catch(e){ui.catErr=CATERR.load;}
  try{d.seen=localStorage.getItem('bp-seen')||'';}catch(e){d.seen='';}
  return d;
}
SYNC.mark=function(){if(PUB||!SYNC.last)return;SYNC.dirty=true;clearTimeout(SYNC.timer);cloudSet('sync');SYNC.timer=setTimeout(SYNC.push,500);};
SYNC.push=async function(){
  if(PUB||SYNC.busy||!SYNC.dirty||!SYNC.last)return;
  SYNC.busy=true;SYNC.dirty=false;
  try{
    db.orders.forEach(o=>{if(!o.token)o.token=genToken();});
    const next=BM.toRows(db),ops=BM.diff(SYNC.last,next);
    if(ops.length){
      const x=await apiJson('/api/sync',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ops})});
      if(!x.r.ok){const e=new Error(x.j.error||'Gagal menyimpan');e.server=true;throw e;}
    }
    SYNC.last=next;SYNC.fails=0;cloudSet('ok');
  }catch(e){
    if(e.message==='login')return;
    if(e.server){
      SYNC.dirty=false;
      try{db=await loadState();SYNC.last=BM.toRows(db);buildShell();ui.modal=null;route();}catch(x){}
      cloudSet('ok');toast('Perubahan ditolak server: '+e.message);
    }else{SYNC.fails++;SYNC.dirty=true;cloudSet('err');clearTimeout(SYNC.timer);SYNC.timer=setTimeout(SYNC.push,Math.min(30000,2000*SYNC.fails));}
  }finally{
    SYNC.busy=false;
    if(SYNC.dirty&&SYNC.status!=='err'){clearTimeout(SYNC.timer);SYNC.timer=setTimeout(SYNC.push,300);}
  }
};
async function autoRefresh(){
  if(PUB||document.visibilityState!=='visible'||SYNC.busy||SYNC.dirty||ui.modal||draft)return;
  const ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return;
  try{
    const d=await loadState();
    if(SYNC.busy||SYNC.dirty||ui.modal)return;
    if(JSON.stringify(d.catReq)!==JSON.stringify(db.catReq)){db.catReq=d.catReq;navBadge();if(ui.page==='catalog')renderView();}
    const rows=BM.toRows(d);
    if(JSON.stringify(rows)===JSON.stringify(SYNC.last))return;
    db=d;SYNC.last=rows;buildShell();cloudMark();renderView();
  }catch(e){}
}
/* unduhan file di browser biasa */
if(!window.claude)window.claude={use:async n=>n==='downloads'?{save:async o=>{const u=URL.createObjectURL(o.data instanceof Blob?o.data:new Blob([o.data]));const a=document.createElement('a');a.href=u;a.download=o.filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);}}:null};

/* ---------- init ---------- */
(async function boot(){
  const bootEl=document.getElementById('boot');
  try{
    if(PUBK){
      document.title='Katalog @bawainpls';
      let d=null;
      try{const x=await apiJson('/api/katalog');if(x.r.ok&&x.j.catalog){d=Object.assign(BM.fromRows({}),{pub:true,catalog:x.j.catalog});d.settings=Object.assign({},d.settings,{waOrder:x.j.wa||''});}else ui.pubErr=true;}catch(e){ui.pubErr=true;}
      db=norm(d||Object.assign(BM.fromRows({}),{pub:true,catalog:{folders:[],items:[]}}));
    }else if(PUBT){
      document.title='Testimoni customer · bawain_pls';
      let d=null;
      try{const x=await apiJson('/api/testimoni');if(x.r.ok&&x.j.reviews)d=BM.fromTestimoni(x.j);}catch(e){}
      db=norm(d||Object.assign(BM.fromRows({}),{pub:true}));
    }else if(PUB){
      document.title='Pelacakan pesanan · bawain_pls';
      let d=null;
      try{d=await loadPub(PUBM[1]);}catch(e){}
      db=norm(d||Object.assign(BM.fromRows({}),{pub:true}));
    }else{db=await loadState();SYNC.last=BM.toRows(db);}
  }catch(e){
    if(e&&e.message==='login')return;
    if(bootEl)bootEl.innerHTML='<div class="boot-in"><b>Data belum bisa dimuat</b><p>'+esc((e&&e.message)||'Coba muat ulang halaman.')+'</p><p><button class="btn btn-primary" onclick="location.reload()">Muat ulang</button> <button class="btn btn-ghost" id="bootOut">Keluar</button></p></div>';
    const bo=document.getElementById('bootOut');if(bo)bo.onclick=()=>{fetch('/api/logout',{method:'POST'}).finally(()=>{location.href='/login';});};
    return;
  }
  if(bootEl)bootEl.remove();
  if(!PUB){buildShell();cloudMark();}
  (function autoRail(){const a=document.getElementById('app'),w=window.innerWidth;if(a&&w>=961&&w<=1180)a.classList.add('collapsed');})();
  route();
  if(!PUB){
    cloudSet('ok');
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')autoRefresh();});
    setInterval(autoRefresh,45000);
  }
})();
})();
