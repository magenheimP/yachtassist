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
| Profil contractora i agenta, oznaka Verified, „plaćeno“ | pravila u `src/lib/business.ts`, `BusinessDashboard.tsx`, `BusinessForm.tsx`, `BusinessCard.tsx` |
| Request a quote (upit kapetana i ponuda) | `QuoteDialog.tsx`, `QuoteRequestCard.tsx`, čuvanje u `profilePreview.ts` |
| Milošev kontrolni panel (`/control`), izmišljeni brojevi | `ControlPanel.tsx`, `PanelCharts.tsx`, `src/content/samplePanel.ts` |
| Forum | `CommunityForum.tsx`, izmišljene teme u `src/content/sampleForum.ts` |
| Live chat | `src/components/CommunityChat.tsx`, izmišljene poruke u `src/content/sampleChat.ts` |

Polje za lozinku je lažno (`PasswordField.tsx`): ne čita se, ne šalje i ne čuva.

Ostalo je pravo i može na `dev` kad pregledaš: Emergency Numbers, Supplies, meni,
kategorije i pretraga, nova početna.

**Urađeno 28.12.2026:** `partner` je spojen u `dev`. Sve probno je sakriveno na `dev` i
na pravom sajtu, a na Miloševom linku se i dalje vidi. Prekidač je `TRIAL` u
`src/lib/trial.ts`. Kad nešto proradi, skini `TRIAL` sa tog dijela.

## Šta treba da uradiš

Redom: prvo A, jer sve ostalo zavisi od naloga. „Gotovo“ znači kad to radi.

### A. Temelj

1. ~~**Lock fajl.**~~ Urađeno 28.12.2026, zajedno sa Next.js 16.5.3 (bezbjednosne
   ispravke).
2. **Dvije baze.** Provjeri da li `partner` i `main` koriste istu. Ako koriste, napravi
   posebnu za `partner`, da probne prijave ne idu među prave.
3. **Pravi nalozi** (email i lozinka), sa ulogama: kapetan, firma, admin.
   - Odluči: Clerk ili Auth.js. Clerk već ima reset lozinke i potvrdu emaila; za
     Auth.js treba i servis za emailove. Provjeri cijenu i uslove.
   - Potvrda emaila je obavezna i treba zaštita od lažnih prijava, jer je firma na
     sajtu čim objavi profil.
   - `PasswordField.tsx` je sada lažno polje, a Log in traži samo email.
   - Gotovo: neko se prijavi na telefonu i vidi isti nalog na računaru.
4. **Slike.** Treba mjesto za čuvanje (npr. Vercel Blob): slike kapetana i brodova,
   logo, do 6 slika radova po firmi i do 3 po upitu. Sada su u pregledaču.
5. **Slanje emailova** (npr. Resend): potvrda naloga, reset lozinke, novi upit firmi,
   nova ponuda kapetanu.

### B. Profili, firme i upiti

6. **Tabele u bazi** (sada postoje samo `Article`, `FuelPrice`, `NewsletterSignup`):
   korisnik, kapetan, brod, firma (sa kategorijama i mjestima), sačuvane firme, upit,
   kome je upit stigao, ponuda. Polja su već opisana kao tipovi u
   `src/lib/profilePreview.ts` i `src/lib/business.ts`.
7. **Zamijeni `src/lib/profilePreview.ts` pravim podacima.** Komponente koriste samo
   funkcije iz tog fajla. Provjere prava idu na server, ne u pregledač.
8. **Firme na sajtu iz baze:** Contractors, Supplies, Transfers i Port Agents. Pravila
   su dolje u „Kako rade liste“.
9. **Request a quote:** jedan upit ide na više firmi i dobija više ponuda (u probi
   samo jednu). Pravila su dolje. Gotovo: kapetan pošalje upit sa jednog uređaja, a
   firma ga vidi i odgovori sa drugog.
10. **Obriši „Trial controls“** i tekstove „Trial version“ kad ovo proradi.

### C. Milošev kontrolni panel

11. **Prebaci `/control` iza admin prijave** prije nego što dobije prave podatke. Sada
    ga može otvoriti svako ko zna adresu, a u njemu su samo izmišljeni podaci.
12. **Poveži dugmad:** Verify, Take off the site, Put back. Zabilježi ko je i kad
    verifikovan. Dogovori sa Milošem da li firma dobija email kad je skine.
13. **Pravi brojevi:** nalozi, datum prijave i zadnje posjete, upiti i ponude po
    kategoriji. Miloš vidi samo brojeve, ne i tekst upita.
14. **Statistika posjeta** (Plausible, Umami ili Vercel Web Analytics): posjetioci po
    sedmici, najgledanije stranice, odakle dolaze.

### D. Community

15. **Forum:** teme u četiri grupe i odgovori, Report, brisanje spama i blokiranje.
    Čitaju i pišu **samo prijavljeni kapetani** (Miloš, 29.12.2026), kao i na chatu.
    Provjera ide na server, da se teme ne vide ni u kodu stranice.
16. **Live chat**, samo za kapetane sa nalogom. Raspored kao mIRC: ljudi u sobi lijevo,
    razgovor u sredini, sobe desno. Treba servis za poruke uživo (npr. Ably, Pusher ili
    Supabase Realtime), čuvanje poruka, ko je prisutan, Report i blokiranje.
17. **Gdje Miloš vidi prijave (Report)** sa foruma i chata: dodaj na njegov panel.

### E. Prije puštanja na pravi sajt

18. **Privatnost i uslovi:** obavještenje o privatnosti (emailovi, telefoni, slike),
    pristanak pri prijavi, pravila foruma i chata, brisanje naloga na zahtjev.
19. **Domen i profesionalni email** kupuju se pred lansiranje (Miloš, 29.12.2026): domen
    `yachtassist.me`, email vjerovatno `info@yachtassist.me`. Do tada
    Contact prikazuje `hello@example.com`; **ne lansirati dok se to ne zamijeni**. Kad
    domen postoji, upiši ga i u `USER_AGENT` u `src/lib/weather.ts`.
    **Podešavanja na Vercelu:** `NEXT_PUBLIC_CONTACT_EMAIL` (bez njega Contact prikazuje
    `hello@example.com`) i `NEXT_PUBLIC_SITE_URL` (bez njega su linkovi u sitemapu na
    adresi pojedinačnog deploya).
20. **Vercel plan:** Hobby je samo za nekomercijalnu upotrebu. Provjeri kad treba Pro.
21. **Firme sa sadašnje liste** (`contractors.ts`, `portAgents.ts`) su primjer. Dogovori
    sa Milošem da li ostaju. Nemaju nalog, pa upite ne mogu da dobiju.
22. **Transfers** nema nijednu firmu, pa je sakrivena (`TRIAL`). Skini to kad Miloš pošalje
    firme.
23. **Google:** kad postanu prave, skini `robots: { index: false }` i dodaj u
    `sitemap.ts` stranicu `/for-businesses`. Forum i chat ostaju sakriveni od Google-a.
24. **Pregledaj i spoji** `partner` → `dev` → `main`.

### Ne treba sada

- **Plaćanje i cijene:** besplatno je za sve do kraja 2027. U bazi samo ostavi mjesto za
  `paid_until`.

## Šta je promijenjeno na `partner`

- **Stranica za kontraktore i agente** (`/for-businesses`, link u dnu sajta). Primjer
  profila i upita na njoj su izmišljeni (`src/content/exampleBusiness.ts`). Skrivena
  je od Google-a dok nema pravih naloga; tada skini `robots` i dodaj je u
  `sitemap.ts`. Na njoj piše da je besplatno do kraja 2027.
- **Sređeno za telefone (29.12.2026):** veći telefoni, emailovi i linkovi na karticama
  (`src/lib/contactLink.ts`), dno sajta u tri grupe, „On this page“ na dugim člancima
  (`ArticleContents.tsx`), i prava stranica za pogrešnu adresu (`not-found.tsx` i
  `[...rest]`). Ništa od ovoga nije probno.
- **Novo: Weather & Wind** (`/weather`, okvir pored cijene goriva). Prava stranica, nije
  probna. Podaci su sa MET Norway: besplatno i bez ključa, ali izvor mora da ostane
  naveden. Kad sajt dobije domen, upiši ga u `USER_AGENT` u `src/lib/weather.ts`.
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
- **Meni:** Guide, Services (Contractors, Supplies, Transfers, Port Agents) i Community
  (Forum, Live Chat).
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
se čuvaju i kad ne plaća. Polje `form` kaže da li je pružalac usluge pojedinac ili
firma (Miloš, 30.12.2026); obavezno je i vidi se na kartici. Izmjena imena, vrste ili kategorije skida oznaku Verified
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
7. Firma čita poruku kapetana **na crnogorskom**, a jednim klikom otvara original
   (Miloš, 29.12.2026). Isto i obrnuto: firma piše ponudu na crnogorskom, a kapetan je čita
   na engleskom, sa originalom na klik. Prevod je zasad samo u primjeru na `/for-businesses`.
   Treba izabrati uslugu za prevođenje (vjerovatno se plaća). Prevedi jednom, kad upit
   stigne, i sačuvaj uz original (`translation` u `QuoteRequest` i u ponudi). Usluzi šalji samo
   tekst problema i ponude, bez imena, telefona i emaila kapetana.
8. **Kapetan izabere jednu ponudu** (`chooseOffer`, Miloš, 29.12.2026). Tada je posao zatvoren:
   - izabrana firma vidi „You got the job“;
   - ostali koji su poslali ponudu dobiju obavještenje da je posao zaključen sa drugim (bez
     imena te firme i cijene) i više ne vide kontakt kapetana;
   - ko nije poslao ponudu, više ne može;
   - Miloš u `/control` vidi statistiku po firmama: koja je dobila koliko poslova, i posljednje
     poslove (firma, kategorija, kada). Bira 30 dana, ovu godinu ili ukupno. Pred kraj 2027.
     time firmama pokazuje koliko su dobile preko sajta, pa poslove čuvaj od prvog dana. Cijena i kapetan ga ne zanimaju, pa ih ne prikazuj.

Za bazu: jedan upit ide na više firmi i dobija više ponuda (u probnoj verziji je u
pregledaču samo jedna firma, pa kapetan može da doda dvije izmišljene ponude,
`src/content/sampleOffers.ts`; to obriši). Email: firmi kad stigne upit, kapetanu kad
stigne ponuda, a svim firmama koje su poslale ponudu kad kapetan izabere.

## Još otvoreno

- Kad u kategoriji nema nikoga ko prima upite, upit zasad ne stiže nikome. Da stigne Milošu je
  ideja za kasnije. Do tada kapetanu treba jasno reći da niko nije primio upit.
- Ko vidi profil kapetana: samo on ili i drugi (čeka se Miloš). Isto važi za grad u kojem
  se trenutno nalazi (`town`): sad ga vidi samo on, a firma ga dobije tek u upitu.

## Novi izgled stranica (Miloš, 30.12.2026)

Stranice više nisu bijele. Iza svake je zatamnjena slika sa početne (`PageBackdrop`), sa
svijetlim tekstom i providnim karticama. Ovo nije probna funkcija, pa se **vidi i na
`dev` i `main` kad spojiš granu**. Boje su na jednom mjestu, `.on-sea` u `globals.css`, a
admin je ostao svijetao. U novim komponentama koristi `bg-card`, `bg-panel` (meniji i
prozori) i `text-accent`, ne `bg-white` i `text-cyan-700`.

## Divers (Miloš, 30.12.2026)

Nova kategorija u Contractors, zasad bez ijednog ronioca. Zato se na `dev` i `main` ne
prikazuje dok ne dodamo prvog (`SHOWN_WORK_CATEGORIES`).

## Jednostavan sajt za kontraktore i agente (Miloš, 30.12.2026, na probi)

Prijavljen kontraktor ili agent ne vidi menije ni cijenu goriva, nego samo svoje upite,
profil i vrijeme. Početna ga vodi na profil. Ostale stranice nisu zaključane. Miloš još
odlučuje da li ostaje. Sve je u jednom commitu („Give signed-in contractors a simpler
site“), pa se vraća sa `git revert`. Kod: `src/lib/businessView.ts`, `BusinessSite.tsx`.

## Dje smo stali (Miloš, 29.12.2026)

Sve što je Miloš do sada tražio je urađeno.

Odbijeno, ne predlagati ponovo: dugme „Need help now“ i servisna knjiga jahte.
