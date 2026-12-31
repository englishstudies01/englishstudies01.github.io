/* New Year strip with Santa above the header.
   It shows by itself from 20 December to 7 January, then hides until next year. */
{
  const now = new Date(), m = now.getMonth(), d = now.getDate();
  if ((m === 11 && d >= 20) || (m === 0 && d <= 7)) {
    const year = now.getFullYear() + (m === 11 ? 1 : 0);
    let first = true; /* Santa flies in once per visit, not on every page */
    try { first = !sessionStorage.getItem("santa"); sessionStorage.setItem("santa", 1); } catch {}
    const deer = (x, y, nose) => `<g transform="translate(${x} ${y})">
      <g fill="none" stroke="#7a4522" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M35 53 23 60 13 56M38 55 30 66 20 67M63 53l9 8 10-2M60 55l5 11 10 4"/></g>
      <path d="M69 42q8-5 9-1-2 6-9 6z" fill="#fff"/>
      <path d="M30 46C28 38 26 32 24 28L15 31Q6 33 6 28 7 24 14 21 20 15 28 18 35 21 38 32 41 37 48 37H62Q72 38 71 48 69 57 58 56 48 53 40 57 32 56 30 46z" fill="#a9683a"/>
      <path d="M28 18q7-6 10-3-1 5-8 6z" fill="#7a4522"/>
      <g fill="none" stroke="#ecd2a4" stroke-width="2.6" stroke-linecap="round"><path d="M24 17Q24 8 17 3M23 10 15 11M27 17Q31 9 28 1M30 9 37 5"/></g>
      <circle cx="18" cy="23.5" r="1.7" fill="#0c1836"/><circle cx="7" cy="27.5" r="${nose ? 3.6 : 2.4}" fill="${nose ? "#ff3b4e" : "#0c1836"}"/>
      <path d="M29 37 40 32" stroke="#c7061c" stroke-width="4.5"/><circle cx="31" cy="40" r="2.6" fill="#ffc83b"/>
    </g>`;
    const santa = `<svg class="santa" viewBox="0 0 330 104" aria-hidden="true">
      <path d="M36 42Q120 62 232 53M124 36Q180 54 232 53" fill="none" stroke="#ffc83b" stroke-width="1.8"/>
      ${deer(0, 10, true)}${deer(88, 4)}
      <path d="M274 60Q266 34 283 25L280 15Q288 19 296 14L294 25Q316 34 309 62z" fill="#b98042"/><path d="M281 26q7 3 14 0" fill="none" stroke="#ffc83b" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M236 70Q234 42 254 39 276 40 278 70z" fill="#e0142c"/>
      <path d="M250 40Q247 54 249 70" fill="none" stroke="#fff" stroke-width="5"/>
      <path d="M262 47Q252 57 238 54" fill="none" stroke="#b00d20" stroke-width="10" stroke-linecap="round"/><path d="M241 49v10" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="234" cy="54" r="5" fill="#0c1836"/>
      <circle cx="254" cy="27" r="11" fill="#f6c7a2"/>
      <path d="M242 29Q239 45 250 49 264 48 267 28 262 24 260 30 252 34 242 29z" fill="#fff"/>
      <circle cx="243" cy="27" r="2.8" fill="#ee9b80"/><circle cx="249" cy="24" r="1.5" fill="#0c1836"/>
      <path d="M243 18Q248 3 262 5 276 7 279 21 272 15 267 16V22z" fill="#e0142c"/><circle cx="279" cy="23" r="4.5" fill="#fff"/><path d="M243 19Q255 14 267 21" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
      <path d="M218 54Q226 58 229 64 250 68 278 62 300 58 312 42 322 44 317 56 312 86 290 87H240Q219 84 218 54z" fill="#c7061c"/>
      <path d="M229 64Q250 68 278 62 300 58 312 42" fill="none" stroke="#ffc83b" stroke-width="4" stroke-linecap="round"/>
      <path d="M248 87v10M286 87v10M318 91Q314 98 304 98H228Q214 97 213 86 216 80 220 85" fill="none" stroke="#ffc83b" stroke-width="3.5" stroke-linecap="round"/>
    </svg>`;
    document.currentScript.insertAdjacentHTML("afterend", `<div class="ny${first ? " fly" : ""}" role="region" aria-label="New Year">
      <div class="in"><p><strong>Happy New Year ${year}!</strong> <span>New year, new English words.</span></p>${santa}</div>
      <svg class="drift" viewBox="0 0 1440 20" preserveAspectRatio="none" aria-hidden="true"><path fill="#fff" d="M0 12Q180 0 380 10T760 9T1120 11T1440 7V20H0z"/></svg>
    </div>`);
    document.documentElement.classList.add("newyear");
  }
}
