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
| Live chat | `src/components/CommunityChat.tsx`, izmišljene poruke u `src/content/sampleChat.ts` |

Polje za lozinku je lažno (`PasswordField.tsx`): ne čita se, ne šalje i ne čuva.

Ostalo je pravo i može na `dev` kad pregledaš: meni, kategorije i pretraga
kontraktora, nova početna. Dugme Save na kontraktorima zavisi od profila.

## Šta treba da uradiš

1. **Pravi nalozi** (email i lozinka) za kapetane i contractore. To je Phase 2.
   - Odluči: Clerk ili Auth.js. Clerk već ima reset lozinke i potvrdu emaila; za
     Auth.js treba i servis za slanje emailova. Provjeri cijenu i uslove.
   - Tabele: korisnik sa ulogom, brodovi, sačuvani kontraktori, slike (treba i
     mjesto za čuvanje slika).
   - Zatim zamijeni `src/lib/profilePreview.ts` pravim podacima.
2. **Baza za `partner`.** Provjeri da li `partner` i `main` koriste istu bazu. Ako
   koriste, probne prijave idu među prave, pa napravi posebnu.
3. **Pravi live chat** umjesto foruma iz plana. Miloš želi raspored kao mIRC: ljudi
   u sobi lijevo, razgovor u sredini, sobe desno. Samo za kapetane sa nalogom.
   Treba servis za poruke uživo, čuvanje poruka, prijava (Report) i brisanje spama.
4. **Spisak prijavljenih u adminu.** Contractor na Sign up ostavi email, koji se
   čuva u `NewsletterSignup` sa `role = "contractor"`. Miloš to sada ne može da vidi.
5. **Obavještenje o privatnosti**, jer skupljamo emailove.
6. **Kontakt email.** Provjeri da je `NEXT_PUBLIC_CONTACT_EMAIL` podešen na Vercelu.
   Ako nije, stranica Contact prikazuje `hello@example.com`.
7. **`npm ci` pada** kod Claude-a (Node 22): u `package-lock.json` fale
   `@emnapi/runtime` i `@emnapi/core`. Pokreni `npm install` i commituj lock fajl.

## Šta je promijenjeno na `partner`

- **Početna:** novi naslov i tekst o kontraktorima, dva dugmeta (Contractors, vodič).
- **Meni:** Guide, Services (Contractors i Port Agents), Community.
- **Contractors:** prvo samo kategorije, pretraga više kategorija, dugme Save.
- **Sign up:** dugme pored cijene goriva; izbor kapetan ili contractor.
- **Novo, probno:** Log in, profil kapetana, live chat.

Admin, baza (`prisma/`), cijene vinjete i takse i zakoni nisu dirani.

## Dogovoreno sa Milošem

- Sajt ima tri dijela: informacije, usluge i community (live chat).
- Miloš lično provjerava sve kontraktore, pa „verified“ u opisu sajta ostaje.
- Redizajn sa žutom bojom je odbijen. Ostaje sadašnji izgled.

## Kako rade liste (Miloš, 28.12.2026)

Važi isto za contractore i port agente.

1. Svako može da se prijavi i napravi pun profil.
2. Profil se **ne vidi na sajtu** dok ga Miloš ne odobri. Miloš lično zove svakoga i
   provjerava ko je i čime se bavi, pa tek onda daje Approved i oznaku Verified.
3. **Ko plati**, vidi mu se pun profil: slike, logo, kontakti, opis, čime se bavi.
4. **Ko ne plati**, vide mu se samo ime i kontakt, iako je popunio isti profil.
5. **Kad pretplata istekne**, profil se vraća na besplatni prikaz (ime i kontakt).
   Ne nestaje sa liste. Ovo mijenja plan iz `CLAUDE.md` (tačke 1 i 6), gdje istekli
   profil nestaje.

Za bazu: odobrenje i plaćanje su dvije odvojene stvari. Vidljiv = odobren. Pun prikaz
= odobren i `now < paid_until`. Podaci punog profila se čuvaju i kad ne plaća.

## Još otvoreno

- Tekst o Miloševoj provjeri na početnoj i na Contractors (čeka se Miloš).
- Profil za contractora (još nije rađen).
- Ko vidi profil kapetana: samo on ili i drugi (čeka se Miloš).
