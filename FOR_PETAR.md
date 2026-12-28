# Za Petra

Šta je Miloš uradio na grani `partner` i šta te čeka. Claude dopunjava ovaj fajl
poslije svake izmjene koja se tiče tebe. Repo je javan: bez lozinki i privatnih
podataka.

Zadnja izmjena: 28.12.2026.
Milošev link: https://yachtassist-milosh.vercel.app/en

## Prije nego što `partner` ide na pravi sajt

**Probne stvari ne smiju na `main` ovakve kakve su.** Rade samo u pregledaču
posjetioca (localStorage), bez servera:

| Šta | Gdje je kod |
|---|---|
| Prijava kapetana, Log in, Log out | `src/components/SignUpForm.tsx`, `LogInForm.tsx` |
| Profil kapetana, brodovi, slike, sačuvani kontraktori | `src/lib/profilePreview.ts` (sve čuvanje je ovdje), `ProfileView.tsx`, `ProfileForm.tsx` |
| Profil contractora i agenta, odobravanje, „plaćeno“ | pravila u `src/lib/business.ts`, `BusinessDashboard.tsx`, `BusinessForm.tsx`, `BusinessCard.tsx` |
| Request a quote (upit kapetana i ponuda) | `QuoteDialog.tsx`, `QuoteRequestCard.tsx`, čuvanje u `profilePreview.ts` |
| Milošev kontrolni panel (`/control`), izmišljeni brojevi | `ControlPanel.tsx`, `PanelCharts.tsx`, `src/content/samplePanel.ts` |
| Forum | `CommunityForum.tsx`, izmišljene teme u `src/content/sampleForum.ts` |
| Live chat | `src/components/CommunityChat.tsx`, izmišljene poruke u `src/content/sampleChat.ts` |

Polje za lozinku je lažno (`PasswordField.tsx`): ne čita se, ne šalje i ne čuva.

Ostalo je pravo i može na `dev` kad pregledaš: meni, kategorije i pretraga
kontraktora, nova početna. Dugmad Save i Request a quote zavise od profila.

## Šta treba da uradiš

1. **Pravi nalozi** (email i lozinka) za kapetane i contractore. To je Phase 2.
   - Odluči: Clerk ili Auth.js. Clerk već ima reset lozinke i potvrdu emaila; za
     Auth.js treba i servis za slanje emailova. Provjeri cijenu i uslove.
   - Tabele: korisnik sa ulogom, brodovi, sačuvani kontraktori, slike (treba i
     mjesto za čuvanje slika).
   - Zatim zamijeni `src/lib/profilePreview.ts` pravim podacima.
2. **Baza za `partner`.** Provjeri da li `partner` i `main` koriste istu bazu. Ako
   koriste, probne prijave idu među prave, pa napravi posebnu.
3. **Pravi forum i live chat** (Community u meniju nudi oba). Forum: teme u četiri
   grupe i odgovori; treba baza, prijava (Report) i brisanje spama. Chat: Miloš želi raspored kao mIRC: ljudi
   u sobi lijevo, razgovor u sredini, sobe desno. Samo za kapetane sa nalogom.
   Treba servis za poruke uživo, čuvanje poruka, prijava (Report) i brisanje spama.
4. **Verifikacija u adminu.** Miloš treba da vidi ko čeka provjeru, sa telefonom, i
   da klikne Verified ili skine firmu sa sajta. Isto tu označava uplatu i do kad
   važi. Probna dugmad („Trial controls“) na profilu contractora se tada brišu.
   Pošto se svako vidi odmah, treba i potvrda emaila i zaštita od lažnih prijava.
   Probni izgled je na `/control`. Prebaci ga **iza admin prijave** prije nego što
   dobije prave podatke: sada ga može otvoriti svako ko zna adresu, a u njemu su
   samo izmišljeni podaci. Za prave brojeve treba:
   - statistika posjeta (npr. Plausible, Umami ili Vercel Web Analytics): posjetioci
     po sedmici, najgledanije stranice i odakle dolaze;
   - datum prijave i zadnje posjete za svaki nalog;
   - broj upita i ponuda po kategoriji. Tekst upita Miloš ne vidi, samo brojeve.
   - Dogovorite da li firma dobija email kad je Miloš skine sa sajta.
5. **Obavještenje o privatnosti**, jer skupljamo emailove.
6. **Kontakt email.** Provjeri da je `NEXT_PUBLIC_CONTACT_EMAIL` podešen na Vercelu.
   Ako nije, stranica Contact prikazuje `hello@example.com`.
7. **`npm ci` pada** kod Claude-a (Node 22): u `package-lock.json` fale
   `@emnapi/runtime` i `@emnapi/core`. Pokreni `npm install` i commituj lock fajl.

## Šta je promijenjeno na `partner`

- **Stranica za kontraktore i agente** (`/for-businesses`, link u dnu sajta). Skrivena
  je od Google-a dok nema pravih naloga; tada skini `robots` i dodaj je u
  `sitemap.ts`. Na njoj piše da je besplatno do kraja 2027.
- **Novo: Emergency Numbers** (`/emergency`, u vodiču, u meniju i u dnu sajta). Brojevi
  i izvori su u `src/lib/emergencyNumbers.ts`. Ovo je prava stranica, nije probna.
- **Novo: Supplies & Shore Services** (`/supplies`, u meniju pod Services). Contractors
  su samo oni koji rade na brodu; oprema, gas, veš i cvijeće su ovdje.
  „Cleaning & Laundry“ je podijeljeno na dvije kategorije.
- **Novo: Transfers** (`/transfers`, u meniju pod Services): Taxi, Private Transfers i
  Rent a Car. Još nema nijedne firme, pa ne ide na pravi sajt dok ih Miloš ne pošalje.
- **Provisioning** je uklonjen, jer to rade port agenti, koji imaju svoju stranicu.
  Bora Marine i South Star Provisioning nisu na spisku agenata, pa ih sada nema na
  sajtu (Miloš ne želi da se dodaju).
- **Contractors:** uklonjene kategorije Medical & Dental i Vet, sa svim firmama u njima.
- **Tekst o provjeri** na početnoj, Contractors i Port Agents: šta znači Verified.
  Firme sa sadašnje liste (primjer) nemaju tu oznaku.
- **Početna:** novi naslov i tekst o kontraktorima, dva dugmeta (Contractors, vodič).
- **Meni:** Guide, Services (Contractors i Port Agents), Community.
- **Contractors:** prvo samo kategorije, pretraga više kategorija, dugme Save.
- **Sign up:** dugme pored cijene goriva; izbor kapetan ili contractor. Ništa se više
  ne upisuje u `NewsletterSignup`; `/api/signup` je obrisan.
- **Novo, probno:** Log in, profil kapetana, profil contractora i agenta, Request a
  quote, forum, live chat.

Admin, baza (`prisma/`), cijene vinjete i takse i zakoni nisu dirani.

## Dogovoreno sa Milošem

- Sajt ima tri dijela: informacije, usluge i community (forum i live chat).
- Miloš lično provjerava svakoga ko dobije Verified. Iz opisa sajta je izbačeno
  „verified“, jer sada na sajtu mogu biti i neprovjereni.
- Redizajn sa žutom bojom je odbijen. Ostaje sadašnji izgled.

## Kako rade liste (Miloš, 28.12.2026)

Važi isto za contractore i port agente.

Pravilo je promijenjeno 28.12.2026. u 11:34; ranije se niko nije vidio bez odobrenja.

1. Svako može da se prijavi i **odmah je na sajtu**.
2. **Verified je samo oznaka.** Miloš lično zove i provjerava ko je firma i čime se
   bavi, pa je dodijeli. Bez nje je firma i dalje na sajtu.
3. **Ko plati** ima pun profil (slike, logo, opis, čime se bavi) i dobija upite,
   bez obzira na to da li je Verified.
4. **Ko ne plati**, vide mu se samo ime i kontakt i ne dobija upite.
5. **Kad pretplata istekne**, vraća se na ime i kontakt. Ne nestaje sa liste. Ovo
   mijenja plan iz `CLAUDE.md` (tačke 1 i 6), gdje istekli profil nestaje.
6. Miloš može svakoga da skine sa sajta.

Za bazu: Verified, plaćanje i „skinut sa sajta“ su tri odvojene stvari. Vidljiv =
nije skinut. Pun prikaz i upiti = vidljiv i `now < paid_until`. Podaci punog profila
se čuvaju i kad ne plaća. Izmjena imena, vrste ili kategorije skida oznaku Verified
do nove provjere; slike i opis ne.

**Do kraja 2027. sajt je besplatan za sve**, pa cijena još ne postoji i plaćanje ti
zasad ne treba. Do tada svako ima pun profil i dobija upite. Pravilo o
plaćanju iznad važi od 2028. Probno dugme „See how it works
from 2028“ na profilu firme pokazuje kako će tada raditi (`hasFullListing` u
`src/lib/business.ts`; na pravom sajtu to ide po datumu, ne po dugmetu).

## Request a quote (Miloš, 28.12.2026)

1. Pored svake kategorije (i kod port agenata) stoji Request a quote.
2. Kapetan sa nalogom opiše problem, gdje je i kad mu treba, i doda slike.
3. Do kraja 2027. upit stiže svima u toj kategoriji. Od 2028. **samo onima
   koji plaćaju**; ko ne plaća, vidi samo koliko je upita propustio.
4. Kapetan može da označi „Send only to Verified businesses“. Tada upit stiže samo
   firmama sa oznakom Verified, a neprovjerena vidi koliko je takvih propustila.
5. Upiti **ne idu Milošu** (odluka 28.12.2026).
6. Contractor pošalje ponudu (cijena i poruka), a kapetan je vidi na svom profilu.

Za bazu: jedan upit ide na više firmi i može da dobije više ponuda (u probnoj
verziji samo jednu). Firma treba da dobije email kad stigne upit, a kapetan kad
stigne ponuda.

## Još otvoreno

- Kad u kategoriji nema nikoga ko prima upite, upit zasad ne stiže nikome. Da stigne Milošu je
  ideja za kasnije. Do tada kapetanu treba jasno reći da niko nije primio upit.
- Ko vidi profil kapetana: samo on ili i drugi (čeka se Miloš).
