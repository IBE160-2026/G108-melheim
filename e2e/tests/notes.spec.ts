import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import {
  createAccount,
  expectMainFitsWidth,
  expectNoAxeViolations,
  newUsername,
  screenshotDir,
  sidewaysOverflow,
} from "./helpers";

// Story 2.1: add notes (/legg-til) and the study set page (/studiesett/{id}).

const PASSWORD = "hemmelig1";
const NOTES =
  "Mitokondriene lager energi i cellen. Cellekjernen inneholder arvestoffet til organismen. " +
  "Ribosomene bygger proteiner av aminosyrer. Kloroplastene fanger sollys i plantecellene. " +
  "Cellemembranen kontrollerer hva som slipper inn og ut.";

async function logIn(page: Page, name: string) {
  await page.goto("/logg-inn");
  await page.getByLabel("Brukernavn").fill(name);
  await page.getByLabel("Passord", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: /Logg inn|Logger inn/ }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Hjem" })).toBeVisible();
}

async function openAddNotes(page: Page, tab: "pdf" | "text" = "text") {
  await page.getByRole("link", { name: "Legg til notater" }).click();
  await expect(page).toHaveURL(/\/legg-til$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Legg til notater");
  // The privacy notice appears once the mode is known.
  await expect(page.getByText("Før du laster opp")).toBeVisible();
  // The PDF tab is the default (Story 2.4); most tests here paste text.
  if (tab === "text") await page.getByRole("radio", { name: "Lim inn tekst" }).check();
  await page.evaluate(() => document.fonts.ready);
}

async function checkLayout(page: Page, width: number, shot: string) {
  await page.setViewportSize({ width, height: width === 360 ? 780 : 900 });
  expect(await sidewaysOverflow(page)).toBe(0);
  await expectMainFitsWidth(page, width);
  await expectNoAxeViolations(page);
  await page.screenshot({ path: `${screenshotDir}/2-1-${shot}-${width}.png`, fullPage: true });
}

test("FR-6, FR-8, FR-13, FR-14: paste notes, reach the set page, with axe at 360 and 1280 px", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  await openAddNotes(page);

  await expect(page).toHaveTitle("Legg til notater – AI Study Buddy");
  await expect(
    page.getByText(
      "Notatene sendes ikke til noen KI-tjeneste. Kortene lages av nettstedet selv, uten KI.",
    ),
  ).toBeVisible();
  await expect(page.getByText("Maks 15 000 ord. Hele setninger gir best kort.")).toBeVisible();
  await expect(
    page.getByText("Tekst: Tomt navn? Da bruker vi de fem første ordene i teksten."),
  ).toBeVisible();
  await expect(page.getByLabel("Språk i notatene")).toHaveValue("nb");

  await page.getByLabel("Notatene dine").fill(NOTES);
  for (const width of [360, 1280]) await checkLayout(page, width, "legg-til");

  await page.getByRole("button", { name: "Lag studiesett" }).click();
  await expect(page).toHaveURL(/\/studiesett\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Mitokondriene lager energi i cellen.",
  );
  await expect(page).toHaveTitle("Mitokondriene lager energi i cellen. – AI Study Buddy");
  await expect(page.getByText("Laget uten KI (testmodus).")).toBeVisible();
  await expect(page.getByText("Ingen KI-nøkkel er satt opp.")).toBeVisible();
  await expect(page.getByText(/^\d+ kort · \d+\. \w+ 20\d\d$/)).toBeVisible();
  // Five sentences give fewer than 10 items, so the «fewer items» notice shows.
  await expect(
    page.getByText(/^Vi laget \d+ kort\. Vi lager kort bare fra hele setninger/),
  ).toBeVisible();
  await expect(page.getByText("Slik sjekker du et kort", { exact: true })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const width of [360, 1280]) await checkLayout(page, width, "studiesett");

  await page.getByRole("link", { name: "Hjem", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("FR-6, FR-7, NFR-9: errors show under the field, focus moves there, nothing is saved", async ({
  page,
  request,
}) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  await openAddNotes(page);

  await page.getByRole("button", { name: "Lag studiesett" }).click();
  const area = page.getByLabel("Notatene dine");
  await expect(area).toBeFocused();
  await expect(area).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByText("Tekstfeltet er tomt.")).toBeVisible();
  await expect(page.getByText("Lim inn notatene dine først.")).toBeVisible();
  await expect(page.getByText("Ingenting er lagret.")).toBeVisible();
  await expect(page).toHaveURL(/\/legg-til$/);
  for (const width of [360, 1280]) await checkLayout(page, width, "legg-til-feil");

  // Too long: 15 001 words; the text stays, the language stays.
  await page.getByLabel("Språk i notatene").selectOption("nn");
  await area.fill(Array(15001).fill("ord").join(" "));
  await page.getByRole("button", { name: "Lag studiesett" }).click();
  await expect(page.getByText("Teksten har 15 001 ord. Grensen er 15 000 ord.")).toBeVisible();
  await expect(page.getByText("Del teksten opp og lag ett studiesett for hver del.")).toBeVisible();
  await expect(page.getByLabel("Språk i notatene")).toHaveValue("nn");
  await expect(area).not.toHaveValue("");

  // Name too long: the name field gets the message and focus.
  await area.fill(NOTES);
  await page.getByLabel("Navn på studiesettet").fill("a".repeat(81));
  await page.getByRole("button", { name: "Lag studiesett" }).click();
  await expect(page.getByText("Navnet er for langt.")).toBeVisible();
  await expect(page.getByText("Bruk høyst 80 tegn.")).toBeVisible();
  await expect(page.getByLabel("Navn på studiesettet")).toBeFocused();
  await expectNoAxeViolations(page);

  // No sentence to use: keywords only.
  await page.getByLabel("Navn på studiesettet").fill("");
  await area.fill("stikkord en to tre");
  await page.getByRole("button", { name: "Lag studiesett" }).click();
  await expect(page.getByText("Vi klarte ikke å lage noen kort fra disse notatene.")).toBeVisible();
  await expect(area).toBeFocused();
  await expect(page).toHaveURL(/\/legg-til$/);
});

test("NFR-11: a double click makes one request and one set", async ({ page, request }) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  await openAddNotes(page);

  let posts = 0;
  await page.route("**/api/study-sets", (route) => {
    if (route.request().method() === "POST") posts += 1;
    return route.continue();
  });
  await page.getByLabel("Notatene dine").fill(NOTES);
  await page.getByRole("button", { name: "Lag studiesett" }).dblclick();
  await expect(page).toHaveURL(/\/studiesett\//);
  expect(posts).toBe(1);
});

test("NFR-7: notes with a script tag stay plain text", async ({ page, request }) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  await openAddNotes(page);

  await page.getByLabel("Navn på studiesettet").fill("<script>alert(1)</script> mitt sett");
  await page.getByLabel("Notatene dine").fill(NOTES);
  await page.getByRole("button", { name: "Lag studiesett" }).click();
  await expect(page).toHaveURL(/\/studiesett\//);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "<script>alert(1)</script> mitt sett",
  );
});

test("FR-4, NFR-11: another student's set and an unknown id give the not-found page", async ({
  page,
  request,
}) => {
  // Student A makes a set through the API; the browser is student B.
  const a = newUsername();
  await createAccount(request, a, PASSWORD);
  const created = await request.post("/api/study-sets", {
    multipart: { name: "", lang: "nb", text: NOTES },
  });
  expect(created.status()).toBe(202);
  const { id } = await created.json();

  const b = newUsername();
  // Registering through the page's own request context also logs the browser in as B.
  await createAccount(page.request, b, PASSWORD);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Hjem" })).toBeVisible();
  for (const address of [`/studiesett/${id}`, "/studiesett/finnes-ikke"]) {
    await page.goto(address);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vi finner ikke denne siden.");
    await expect(page.getByRole("link", { name: "Til hjem" })).toBeVisible();
    await expect(page.locator("body")).not.toContainText("Mitokondriene");
  }
  await checkLayout(page, 360, "studiesett-ikke-funnet");
});

test("FR-4: a logged-out visitor opening /legg-til or a set is sent to log in", async ({
  page,
}) => {
  for (const address of ["/legg-til", "/studiesett/abc"]) {
    await page.goto(address);
    await expect(page).toHaveURL(/\/logg-inn/);
  }
});

// Story 2.3: the making screen /lager/{id}.

async function newSetViaApi(page: Page): Promise<string> {
  startedAt = new Date().toISOString();
  // Registering through the page's own request context also logs the browser in.
  await createAccount(page.request, newUsername(), PASSWORD);
  const created = await page.request.post("/api/study-sets", {
    multipart: { name: "Cellebiologi", lang: "nb", text: NOTES },
  });
  expect(created.status()).toBe(202);
  return (await created.json()).id;
}

// Set when each test starts, so the mocked wait counts from there.
let startedAt = new Date().toISOString();

function statusBody(id: string, status: "making" | "ready") {
  return JSON.stringify({
    id,
    name: "Cellebiologi",
    status,
    ai_mode: false,
    created_at: startedAt,
  });
}

test("FR-15, NFR-9: the making screen shows the wait, passes axe, then opens the set by itself", async ({
  page,
}) => {
  const id = await newSetViaApi(page);
  let polls = 0;
  await page.route(`**/api/study-sets/${id}/status`, (route) => {
    polls += 1;
    return route.fulfill({
      contentType: "application/json",
      body: statusBody(id, polls <= 2 ? "making" : "ready"),
    });
  });

  await page.goto(`/lager/${id}`);
  await expect(page.getByRole("heading", { level: 1, name: "Lager studiesettet" })).toBeVisible();
  await expect(page).toHaveTitle("Lager studiesettet – AI Study Buddy");
  await expect(page.getByText("«Cellebiologi»")).toBeVisible();
  await expect(page.getByText(/^Har ventet \d+:\d\d$/)).toBeVisible();
  await expect(page.getByText("Vi lager kort og quiz fra setninger i notatene.")).toBeVisible();
  await expect(page.getByText("Du kan gå fra siden.")).toBeVisible();
  await expect(
    page.getByText("Studiesettet dukker opp på hjemsiden når det er klart."),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Gå til hjem" })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const width of [360, 1280]) await checkLayout(page, width, "lager");

  // The poll then answers `ready`: the set page opens by itself.
  await expect(page).toHaveURL(new RegExp(`/studiesett/${id}$`), { timeout: 15_000 });
  await expect(page.getByRole("heading", { level: 1, name: "Cellebiologi" })).toBeVisible();
});

test("FR-15: after 2:00 the long-wait line is added once, and a reload shows the same wait", async ({
  page,
}) => {
  const id = await newSetViaApi(page);
  await page.route(`**/api/study-sets/${id}/status`, (route) =>
    route.fulfill({ contentType: "application/json", body: statusBody(id, "making") }),
  );
  await page.clock.install();
  await page.goto(`/lager/${id}`);
  await expect(page.getByText("Vi lager kort og quiz fra setninger i notatene.")).toBeVisible();
  await expect(page.getByText("Det tar lengre tid enn vanlig.")).toHaveCount(0);
  await page.clock.runFor(125_000);
  await expect(
    page.getByText("Det tar lengre tid enn vanlig. Du kan fortsatt gå fra siden."),
  ).toHaveCount(1);
  // The wait counts from the mocked `created_at`, set before the API call that makes the set, so
  // a slow start adds a few seconds to the 125 s of fake time: not an exact 2:05.
  await expect(page.getByText(/^Har ventet 2:(0[5-9]|1\d)$/)).toBeVisible();
  await checkLayout(page, 360, "lager-lang-ventetid");

  // A reload shows the same wait: it counts from the set's creation, not from the page load.
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Lager studiesettet" })).toBeVisible();
  await page.clock.runFor(1000);
  await expectNoAxeViolations(page);
  await expect(page.getByText(/^Har ventet 2:\d\d$/)).toBeVisible();
  await expect(page.getByText("Det tar lengre tid enn vanlig.")).toHaveCount(1);
});

test("FR-15: the set page of a set still being made sends the student to the making screen", async ({
  page,
}) => {
  const id = await newSetViaApi(page);
  await page.route(`**/api/study-sets/${id}/status`, (route) =>
    route.fulfill({ contentType: "application/json", body: statusBody(id, "making") }),
  );
  await page.route(`**/api/study-sets/${id}`, (route) =>
    route.fulfill({
      status: 409,
      contentType: "application/json",
      body: JSON.stringify({ error: { code: "set_not_ready", field: null, params: null } }),
    }),
  );
  await page.goto(`/studiesett/${id}`);
  await expect(page).toHaveURL(new RegExp(`/lager/${id}$`));
  await expect(page.getByRole("heading", { level: 1, name: "Lager studiesettet" })).toBeVisible();
});

test("FR-4, NFR-11: another student's making screen gives the not-found page", async ({
  page,
  request,
}) => {
  await createAccount(request, newUsername(), PASSWORD);
  const created = await request.post("/api/study-sets", {
    multipart: { name: "", lang: "nb", text: NOTES },
  });
  const { id } = await created.json();
  await createAccount(page.request, newUsername(), PASSWORD);
  await page.goto(`/lager/${id}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vi finner ikke denne siden.");
  await expect(page.locator("body")).not.toContainText("Lager studiesettet");
});

test("FR-15: a repeated submit with the same key makes one set", async ({ page, request }) => {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  const body = { name: "Dobbel", lang: "nb", text: NOTES };
  const headers = { "Idempotency-Key": "e2e-" + name };
  const first = await page.request.post("/api/study-sets", { multipart: body, headers });
  const second = await page.request.post("/api/study-sets", { multipart: body, headers });
  expect(first.status()).toBe(202);
  expect(second.status()).toBe(202);
  expect((await second.json()).id).toBe((await first.json()).id);
});

// Story 2.4: upload a PDF.

const SAMPLES = "/sample-notes";

async function checkPdfLayout(page: Page, width: number, shot: string) {
  await page.setViewportSize({ width, height: width === 360 ? 780 : 900 });
  expect(await sidewaysOverflow(page)).toBe(0);
  await expectMainFitsWidth(page, width);
  await expectNoAxeViolations(page);
  await page.screenshot({ path: `${screenshotDir}/2-4-${shot}-${width}.png`, fullPage: true });
}

async function startPdfTest(page: Page, request: Parameters<typeof createAccount>[0]) {
  const name = newUsername();
  await createAccount(request, name, PASSWORD);
  await logIn(page, name);
  await openAddNotes(page, "pdf");
}

test("FR-5, UX-DR21, UX-DR22: the PDF tab is the default, shows the chosen file, and a PDF becomes a set", async ({
  page,
  request,
}) => {
  await startPdfTest(page, request);

  await expect(
    page.getByRole("group", { name: "Hvordan vil du legge til notatene?" }),
  ).toBeVisible();
  await expect(page.getByRole("radio", { name: "PDF" })).toBeChecked();
  await expect(page.getByText("PDF med tekst, maks 30 sider og 10 MB.")).toBeVisible();
  await expect(page.getByText("PDF: Tomt navn? Da bruker vi filnavnet.")).toBeVisible();
  await expect(page.getByLabel("Notatene dine")).toHaveCount(0);
  // The privacy notice is the same on both tabs.
  await expect(page.getByText("Før du laster opp")).toBeVisible();
  for (const width of [360, 1280]) await checkPdfLayout(page, width, "pdf-fane");

  await page.getByLabel("PDF-fil").setInputFiles(`${SAMPLES}/nb-kort.pdf`);
  await expect(page.getByText("nb-kort.pdf")).toBeVisible();
  await expect(page.getByText(/^\d+ KB$/)).toBeVisible();
  await expect(page.getByText("Bytt", { exact: true })).toBeVisible();
  for (const width of [360, 1280]) await checkPdfLayout(page, width, "pdf-valgt");

  await page.getByRole("button", { name: "Lag studiesett" }).click();
  await expect(page).toHaveURL(/\/studiesett\/[0-9a-f-]{36}$/);
  // The empty name became the file name.
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("nb-kort");
  // The short sample gives fewer than 10 items, so the «fewer items» notice shows (FR-13).
  await expect(
    page.getByText(/^Vi laget \d+ kort\. Vi lager kort bare fra hele setninger/),
  ).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await checkPdfLayout(page, 360, "pdf-studiesett");
});

test("FR-6: the tabs use arrow keys and keep the name, language and pasted text", async ({
  page,
  request,
}) => {
  await startPdfTest(page, request);
  await page.getByLabel("Navn på studiesettet").fill("Mitt navn");
  await page.getByLabel("Språk i notatene").selectOption("en");

  await page.getByRole("radio", { name: "PDF" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Lim inn tekst" })).toBeChecked();
  await expect(
    page.getByText("Tekst: Tomt navn? Da bruker vi de fem første ordene i teksten."),
  ).toBeVisible();
  await page.getByLabel("Notatene dine").fill(NOTES);

  await page.getByRole("radio", { name: "PDF" }).check();
  await expect(page.getByLabel("Navn på studiesettet")).toHaveValue("Mitt navn");
  await expect(page.getByLabel("Språk i notatene")).toHaveValue("en");
  await page.getByRole("radio", { name: "Lim inn tekst" }).check();
  await expect(page.getByLabel("Notatene dine")).toHaveValue(NOTES);
});

test("FR-7, NFR-7: an 11 MB file sent through port 3000 gives file_too_large and nothing is saved", async ({
  page,
  request,
}) => {
  await startPdfTest(page, request);
  const pdf = readFileSync(`${SAMPLES}/nb-kort.pdf`);
  const eleven = Buffer.concat([pdf, Buffer.alloc(11 * 1024 * 1024 - pdf.length, 10)]);
  await page
    .getByLabel("PDF-fil")
    .setInputFiles({ name: "stor.pdf", mimeType: "application/pdf", buffer: eleven });
  await expect(page.getByText("11,0 MB")).toBeVisible();
  await page.getByRole("button", { name: "Lag studiesett" }).click();

  await expect(page.getByText("Filen er for stor. Grensen er 10 MB.")).toBeVisible();
  await expect(page.getByText("Lagre PDF-en i mindre størrelse, eller del den opp.")).toBeVisible();
  await expect(page.getByText("Ingenting er lagret.")).toBeVisible();
  await expect(page.getByLabel("PDF-fil")).toBeFocused();
  await expect(page.getByLabel("PDF-fil")).toHaveAttribute("aria-invalid", "true");
  await expect(page).toHaveURL(/\/legg-til$/);
  for (const width of [360, 1280]) await checkPdfLayout(page, width, "pdf-for-stor");
});

test("FR-7: a file over the proxy's body limit is refused in the browser, with no request", async ({
  page,
  request,
}) => {
  await startPdfTest(page, request);
  let posts = 0;
  await page.route("**/api/study-sets", (route) => {
    if (route.request().method() === "POST") posts += 1;
    return route.continue();
  });
  await page.getByLabel("PDF-fil").setInputFiles({
    name: "enorm.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.alloc(16 * 1024 * 1024, 10),
  });
  await page.getByRole("button", { name: "Lag studiesett" }).click();
  await expect(page.getByText("Filen er for stor. Grensen er 10 MB.")).toBeVisible();
  expect(posts).toBe(0);
});

test("FR-7: a PDF with more than 30 pages gives too_many_pages with the count", async ({
  page,
  request,
}) => {
  await startPdfTest(page, request);
  await page.getByLabel("PDF-fil").setInputFiles(`${SAMPLES}/problems/for-mange-sider.pdf`);
  await page.getByRole("button", { name: "Lag studiesett" }).click();
  await expect(page.getByText("PDF-en har 31 sider. Grensen er 30 sider.")).toBeVisible();
  await expect(
    page.getByText("Del notatene opp i flere filer og last opp én om gangen."),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/legg-til$/);
});

test("NFR-11: a scanned PDF and pressing the button with no file show a message, never a crash", async ({
  page,
  request,
}) => {
  await startPdfTest(page, request);
  await page.getByRole("button", { name: "Lag studiesett" }).click();
  await expect(page.getByText("Du har ikke valgt en fil.")).toBeVisible();
  await expect(page.getByLabel("PDF-fil")).toBeFocused();

  await page.getByLabel("PDF-fil").setInputFiles(`${SAMPLES}/problems/skannet.pdf`);
  await page.getByRole("button", { name: "Lag studiesett" }).click();
  await expect(page.getByText("Vi fant ingen tekst i PDF-en.")).toBeVisible();
  await expect(page.getByText("Ingenting er lagret.")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Legg til notater" })).toBeVisible();
  await expectNoAxeViolations(page);
});

const PDF_PROBLEMS = [
  { file: "skannet.pdf", first: "Vi fant ingen tekst i PDF-en.", shot: "skannet" },
  { file: "passord.pdf", first: "PDF-en er låst med passord.", shot: "passord" },
  {
    file: "skadet.pdf",
    first: "Vi klarte ikke å åpne PDF-en. Den kan være skadet.",
    shot: "skadet",
  },
  { file: "ikke-pdf.pdf", first: "Filen er ikke en PDF.", shot: "ikke-pdf" },
] as const;

test("FR-9, NFR-4, NFR-11: every PDF problem file shows its own message under the picker, nothing saved", async ({
  page,
  request,
}) => {
  await startPdfTest(page, request);
  await page.getByLabel("Navn på studiesettet").fill("Mitt navn");
  for (const problem of PDF_PROBLEMS) {
    await page.getByLabel("PDF-fil").setInputFiles(`${SAMPLES}/problems/${problem.file}`);
    await page.getByRole("button", { name: "Lag studiesett" }).click();
    await expect(page.getByText(problem.first)).toBeVisible();
    await expect(page.getByText("Ingenting er lagret.")).toBeVisible();
    await expect(page.getByLabel("PDF-fil")).toBeFocused();
    await expect(page.getByLabel("PDF-fil")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel("Navn på studiesettet")).toHaveValue("Mitt navn");
    await expect(page).toHaveURL(/\/legg-til$/);
    for (const width of [360, 1280]) await checkPdfLayout(page, width, `feil-${problem.shot}`);
    await expectNoAxeViolations(page);
  }
});
