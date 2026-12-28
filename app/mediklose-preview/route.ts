// Mediklose public landing page. This document has its own navigation and CSS.
const html = `<!doctype html>
<html lang="en-IN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#ffffff">
  <title>Mediklose — OPD appointments and queue tracking</title>
  <meta name="description" content="Explore OPD booking, see how a hospital queue works and log in to manage your visits with Mediklose.">
  <meta name="robots" content="noindex">
  <link rel="preload" href="/mediklose-landing/assets/400Regular.woff" as="font" type="font/woff" crossorigin>
  <link rel="icon" href="/mediklose-landing/assets/mark.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/mediklose-landing/style.css">
  <script defer src="/mediklose-landing/helix.js"></script>
  <script defer src="/mediklose-landing/home.js"></script>
  <link rel="stylesheet" href="/mediklose-landing/story.css">
  <script defer src="/mediklose-landing/story.js"></script>
</head>
<body>
<svg xmlns="http://www.w3.org/2000/svg" class="symbols" aria-hidden="true">
  <symbol id="prev" viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.5 6.5"/></symbol>
  <symbol id="next" viewBox="0 0 24 24"><path d="m9.5 5.5 6.5 6.5-6.5 6.5"/></symbol>
  <symbol id="calendar" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M3 10h18M8 15.3l2.3 2.2 5-5"/></symbol>
  <symbol id="person" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/></symbol>
  <symbol id="queue" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.4"/><path d="M12 6v6l4 2.3"/></symbol>
  <symbol id="file" viewBox="0 0 24 24"><path d="M3 8h17a1.6 1.6 0 0 1 1.6 1.6V18a2.3 2.3 0 0 1-2.3 2.3H4.6A2.3 2.3 0 0 1 2.3 18V6.3A2.3 2.3 0 0 1 4.6 4h4.6L12 6.5h6.4q1.8 0 1.8 1.5M12 11.5v5.3m-2.7-2.65h5.4"/></symbol>
  <symbol id="scope" viewBox="0 0 24 24"><path d="M4.5 3H3v5a5 5 0 0 0 10 0V3h-1.5M8 13v2.8a5.5 5.5 0 0 0 11 0v-2M5 2v2m6-2v2"/><circle cx="19" cy="11.3" r="2.5"/></symbol>
  <symbol id="plus" viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></symbol>
  <symbol id="close" viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6"/></symbol>
  <symbol id="menu" viewBox="0 0 24 24"><path d="M3 8h18M3 16h18"/></symbol>
  <symbol id="pause" viewBox="0 0 24 24"><path stroke-width="2.5" d="M8.7 6v12m6.6-12v12"/></symbol>
  <symbol id="play" viewBox="0 0 24 24"><path d="m7.5 5 11 7-11 7z"/></symbol>
  <symbol id="check" viewBox="0 0 24 24"><path d="m5 12 4.5 4.5L19 7"/></symbol>
  <symbol id="pulse" viewBox="0 0 34 20"><path d="M1 10h8l3-6 5.1 13 4.5-14 3.5 7H33"/></symbol>
</svg>
<a class="skip" href="#main">Skip to main content</a>
<header class="nav" id="navigation">
  <div class="wrap nav-inner">
    <a class="brand" href="#home" aria-label="Mediklose home"><img src="/mediklose-landing/assets/mark.svg" alt="" width="38" height="38">Mediklose</a>
    <nav id="links" aria-label="Main">
      <a href="#home" aria-current="location">Overview</a>
      <a href="#how-it-works">How it works</a>
      <a href="#doctors">Doctors</a>
      <a href="#faq">FAQs</a>
    </nav>
    <div class="account">
      <a class="pill dark login-link" href="/login"><svg><use href="#person"/></svg>Log in</a>
      <button id="menuButton" class="circle mobile" aria-expanded="false" aria-controls="links" aria-label="Menu"><svg><use href="#menu"/></svg></button>
    </div>
  </div>
  <div id="reading" aria-hidden="true"></div>
</header>
<main id="main">
  <section class="intro" id="home">
    <div class="helix" aria-hidden="true"><canvas id="dna"></canvas></div>
    <div class="wrap front">
      <div class="intro-text">
        <div class="label"><svg viewBox="0 0 34 20"><use href="#pulse"/></svg>Outpatient care</div>
        <h1>Book your visit.<br>Track your turn<span>.</span></h1>
        <p>Book an outpatient appointment online and see when your doctor is ready for you.</p>
        <div class="actions">
          <a class="pill dark" href="/login"><svg><use href="#calendar"/></svg>Log in to book</a>
          <a class="text-link" href="#about">Explore Mediklose</a>
        </div>
      </div>
      <button class="circle" id="pauseButton" title="Pause animation" aria-label="Pause animation"><svg><use href="#pause"/></svg></button>
    </div>
    <div class="wrap broadcast" role="region" aria-label="Explore Mediklose features">
      <a id="teaser" href="#doctors">
        <span id="issue">01</span>
        <span><small id="period">Before your visit</small><span id="headline">Choosing a doctor</span></span>
        <span id="digest">Compare departments and see where each doctor consults before booking.</span>
      </a>
      <div class="switches"><button class="circle" aria-label="Previous feature" data-shift="intro" data-by="-1"><svg><use href="#prev"/></svg></button><button class="circle" aria-label="Next feature" data-shift="intro" data-by="1"><svg><use href="#next"/></svg></button></div>
      <span class="meter" aria-hidden="true"></span>
    </div>
  </section>
  <section id="about" aria-labelledby="mission">
    <div class="ticker" data-words="OPD appointments|Live queues|Visit records" aria-hidden="true"></div>
    <div class="wrap statement">
      <h2 id="mission">A hospital visit shouldn’t take your whole day. Know your turn, plan your time and keep each visit on record.</h2>
      <div class="orbit" aria-hidden="true"><div><img src="/mediklose-landing/assets/mark.svg" alt=""></div><i></i><i></i><i></i></div>
    </div>
  </section>
  <section class="wrap feature-pair" id="features" aria-labelledby="careHeading">
    <figure class="sculpture">
      <img src="/mediklose-landing/assets/scope.webp" loading="lazy" alt="" >
      <a class="photo-link" href="#doctors"><span class="faces"><img src="/mediklose-landing/assets/person0.webp" loading="lazy" alt="" ><img src="/mediklose-landing/assets/person1.webp" loading="lazy" alt="" ><img src="/mediklose-landing/assets/person3.webp" loading="lazy" alt="" ></span>Explore doctors<svg><use href="#plus"/></svg></a>
    </figure>
    <div class="care-copy">
      <div class="care-lead">
        <div><div class="label">Finding care</div><h2 id="careHeading">Where to<br> start<span>.</span></h2>
          <p>Look up a hospital you know or start with a department.</p></div>
        <figure class="sculpture mini"><img src="/mediklose-landing/assets/cross.webp" loading="lazy" alt="" ></figure>
      </div>
      <div class="routes">
        <details name="browse" open><summary>By hospital</summary><p>See which departments offer outpatient visits at the hospital you choose.</p><button class="text-link" data-browse="hospital">Explore sample hospitals</button></details>
        <details name="browse"><summary>By department</summary><p>Compare doctors in the same specialty across different hospitals.</p><button class="text-link" data-browse="department">Explore sample departments</button></details>
        <details name="browse"><summary>By doctor</summary><p>Check a doctor’s specialty and where they see patients.</p><a class="text-link" href="#doctors">See sample profiles</a></details>
      </div>
    </div>
  </section>
  <section id="how-it-works" class="walk" aria-label="How it works">
    <div class="story">
      <div class="ticker lilac" data-words="Choose your doctor|Book online|Follow your turn|Keep your records" aria-hidden="true"></div>
      <div class="stack" aria-live="polite">
        <article class="sheet" aria-hidden="false">
          <img src="/mediklose-landing/assets/scope.webp" loading="lazy" alt="" ><div><small>Step 1 of 4</small><h3>Choose a doctor</h3><p>Pick a hospital and department to see the doctors who consult there.</p></div>
        </article>
        <article class="sheet" aria-hidden="true">
          <img src="/mediklose-landing/assets/calendar.webp" loading="lazy" alt="" ><div><small>Step 2 of 4</small><h3>Book your visit</h3><p>Choose a day and time. Your appointment slip shows your OPD token.</p></div>
        </article>
        <article class="sheet" aria-hidden="true">
          <img src="/mediklose-landing/assets/ticket.webp" loading="lazy" alt="" ><div><small>Step 3 of 4</small><h3>Follow your turn</h3><p>Check the token being called and see how many people are ahead of you.</p></div>
        </article>
        <article class="sheet" aria-hidden="true">
          <img src="/mediklose-landing/assets/folder.webp" loading="lazy" alt="" ><div><small>Step 4 of 4</small><h3>Keep your records</h3><p>Find the notes and prescriptions your doctor shared after your visit.</p></div>
        </article>
      </div>
      <div class="switches"><button class="circle" aria-label="Previous step" data-shift="how" data-by="-1"><svg><use href="#prev"/></svg></button><div class="dots"><button class="step" aria-label="Show step 1" aria-pressed="true"><i></i></button><button class="step" aria-label="Show step 2" aria-pressed="false"><i></i></button><button class="step" aria-label="Show step 3" aria-pressed="false"><i></i></button><button class="step" aria-label="Show step 4" aria-pressed="false"><i></i></button></div><button class="circle" aria-label="Next step" data-shift="how" data-by="1"><svg><use href="#next"/></svg></button></div>
    </div>
  </section>
  <section class="journey" id="journey" aria-labelledby="journeyHead">
    <div class="wrap timeline">
      <div class="lineHead"><h2 id="journeyHead">On the day<br> of your <span>visit.</span></h2><a class="pill outline" href="#queue-demo">Try the queue</a></div>
      <div id="moment" aria-live="polite">
        <div class="label" id="when">Before you leave</div>
        <p id="tip">Check your appointment slip for the hospital, department and reporting time.</p>
      </div>
      <div class="stops">
        <div class="trail" aria-hidden="true"><i></i></div>
        <button aria-pressed="true"><i></i>At home</button><button aria-pressed="false"><i></i>Arrival</button><button aria-pressed="false"><i></i>Waiting</button><button aria-pressed="false"><i></i>Afterwards</button>
      </div>
    </div>
  </section>
  <section id="queue-demo" class="wrap demo">
    <figure class="visit-image"><img src="/mediklose-landing/assets/visit.webp" loading="lazy" width="2020" height="673" alt="A doctor listening to a patient at an outpatient visit"></figure>
    <div class="demo-card">
      <div class="label">Queue demonstration</div>
      <h2>Your place in line</h2>
      <div class="tokens"><div>Now serving<b data-current>21</b></div><div>Your token<b>24</b></div></div>
      <p data-ahead aria-live="polite">2 patients ahead of you</p>
      <button class="pill dark" data-advance>Call next token</button>
    </div>
  </section>

  <section id="for-users" class="wrap spaced" aria-labelledby="guideHead">
    <div class="lineHead">
      <div><div class="label">Patient guides</div><h2 id="guideHead">A little help <span>before<br>you go.</span></h2></div>
      <div class="switches"><button class="circle" aria-label="Previous guide" data-shift="guideRow" data-by="-1"><svg><use href="#prev"/></svg></button><button class="circle" aria-label="Next guide" data-shift="guideRow" data-by="1"><svg><use href="#next"/></svg></button></div>
    </div>
    <div class="rail" id="guideRow" aria-label="Guides for your appointment">
      <button class="guide" data-guide="0"><img src="/mediklose-landing/assets/calendar.webp" loading="lazy" alt="" ><small>Packing checklist</small><strong>What to bring to the OPD</strong><span class="read">Read guide<svg><use href="#plus"/></svg></span></button>
      <button class="guide" data-guide="1"><img src="/mediklose-landing/assets/ticket.webp" loading="lazy" alt="" ><small>Queue basics</small><strong>Reading your OPD token</strong><span class="read">Read guide<svg><use href="#plus"/></svg></span></button>
      <button class="guide" data-guide="2"><img src="/mediklose-landing/assets/scope.webp" loading="lazy" alt="" ><small>Your next visit</small><strong>Planning a follow-up</strong><span class="read">Read guide<svg><use href="#plus"/></svg></span></button>
      <button class="guide" data-guide="3"><img src="/mediklose-landing/assets/folder.webp" loading="lazy" alt="" ><small>Visit records</small><strong>Finding a previous note</strong><span class="read">Read guide<svg><use href="#plus"/></svg></span></button>
      <button class="guide" data-guide="4"><img src="/mediklose-landing/assets/cross.webp" loading="lazy" alt="" ><small>At reception</small><strong>Getting help at the hospital</strong><span class="read">Read guide<svg><use href="#plus"/></svg></span></button>
    </div>
  </section>
  <section id="doctors" class="wrap spaced" aria-labelledby="profileHead">
    <div class="lineHead">
      <div><div class="label">Sample profiles</div><h2 id="profileHead">Find a doctor<span>.</span></h2></div>
      <div class="switches"><button class="circle" aria-label="Previous doctor" data-shift="people" data-by="-1"><svg><use href="#prev"/></svg></button><button class="circle" aria-label="Next doctor" data-shift="people" data-by="1"><svg><use href="#next"/></svg></button></div>
    </div>
    <div class="rail" id="people" aria-label="Example doctors">
      <button class="profile" data-profile="0" aria-label="View Dr A. Sen, General medicine, Meadow Park Hospital">
        <img src="/mediklose-landing/assets/person0.webp" loading="lazy" alt="" >
        <span class="bio"><strong>Dr A. Sen</strong><span>General medicine</span><span class="bio-more">Meadow Park Hospital<span>View profile <svg><use href="#plus"/></svg></span></span></span>
      </button>
      <button class="profile" data-profile="1" aria-label="View Dr N. Kapoor, Orthopaedics, Meadow Park Hospital">
        <img src="/mediklose-landing/assets/person1.webp" loading="lazy" alt="" >
        <span class="bio"><strong>Dr N. Kapoor</strong><span>Orthopaedics</span><span class="bio-more">Meadow Park Hospital<span>View profile <svg><use href="#plus"/></svg></span></span></span>
      </button>
      <button class="profile" data-profile="2" aria-label="View Dr R. Menon, General medicine, Lakeview Medical Centre">
        <img src="/mediklose-landing/assets/person2.webp" loading="lazy" alt="" >
        <span class="bio"><strong>Dr R. Menon</strong><span>General medicine</span><span class="bio-more">Lakeview Medical Centre<span>View profile <svg><use href="#plus"/></svg></span></span></span>
      </button>
      <button class="profile" data-profile="3" aria-label="View Dr S. Iyer, Dermatology, Lakeview Medical Centre">
        <img src="/mediklose-landing/assets/person3.webp" loading="lazy" alt="" >
        <span class="bio"><strong>Dr S. Iyer</strong><span>Dermatology</span><span class="bio-more">Lakeview Medical Centre<span>View profile <svg><use href="#plus"/></svg></span></span></span>
      </button>
    </div>
    <div class="lineHead after-people"><p>Fictional profiles for this preview.</p><button class="text-link" data-open="find">Browse by specialty</button></div>
  </section>
  <section id="history" aria-labelledby="historyHead">
    <div class="ticker split" data-words="Your medical history|One visit at a time" aria-hidden="true"></div>
    <div class="memory">
      <div class="wrap notebook">
        <div><div class="label">Sample records</div><h2 id="historyHead">Your visits, <br>in <span>order.</span></h2><p>Choose a date to see what the doctor shared that day.</p></div>
        <div class="dates"><button aria-pressed="true">6 Mar</button><button aria-pressed="false">8 Apr</button><button aria-pressed="false">12 May</button><button aria-pressed="false">3 Jun</button></div>
        <div class="folder" aria-live="polite">
          <div id="note">
            <img src="/mediklose-landing/assets/person0.webp" loading="lazy" alt="" id="notepic">
            <div class="paper"><small id="noteBy">Dr A. Sen · 6 March</small><h3 id="noteTitle">First consultation</h3><p id="noteText">Your consultation summary and a list of reports to bring to the next visit.</p><button class="text-link" data-record="3">Read sample note</button></div>
          </div>
        </div>
      </div>
    </div>
  </section>
  <section id="faq" class="wrap faq">
    <div><div class="label">FAQs</div><h2>Common<br>questions<span>.</span></h2></div>
    <div class="answers">
      <details open><summary>What is an OPD appointment?</summary><p>OPD stands for outpatient department. It’s where you see a doctor at a hospital without being admitted for an overnight stay.</p></details>
      <details><summary>Do I need to log in?</summary><p>You can explore the guides and sample profiles here. Log in to book a visit, check your own token or open your personal medical records.</p></details>
      <details><summary>Does my token show an exact time?</summary><p>It shows where you are in the queue. Visit lengths can vary. Check your appointment slip for the reporting time and follow the hospital’s check-in instructions.</p></details>
      <details><summary>Where can I find my past visits?</summary><p>After logging in, open <b>Medical records</b> and choose a date to see the notes shared for that appointment.</p></details>
      <details><summary>Are these appointments real?</summary><p>The hospitals, doctors, appointment times, tokens and records on this page are examples. Choose <b>Log in</b> to open the Mediklose sign-in page.</p></details>
    </div>
  </section>
  <section id="film" aria-label="Mediklose">
    <div class="film-stage" aria-hidden="true"><img src="/mediklose-landing/assets/cells.webp" loading="lazy" alt="" ><canvas id="particles"></canvas><div class="wordmark">Mediklose</div></div>
  </section>
  <section id="begin" class="wrap begin" aria-labelledby="lastHead">
    <h2 id="lastHead">Get started<span>.</span></h2>
    <div class="pass" aria-hidden="true"><div><img width="24" height="24" src="/mediklose-landing/assets/mark.svg" alt="">Mediklose</div><div>OPD token <b>24</b></div></div>
    <p>Log in to book your next hospital visit.</p>
    <a class="pill dark" href="/login"><svg><use href="#person"/></svg>Log in to Mediklose</a>
  </section>
</main>
<footer class="wrap">
  <a class="brand" href="#home"><img src="/mediklose-landing/assets/mark.svg" width="32" height="32" alt="">Mediklose</a>
  <span>Profiles and records shown are examples</span>
  <a class="text-link" href="#home">Back to top</a>
</footer>
<dialog id="portal" aria-labelledby="modalHeading">
  <div class="dialog-top"><span>Mediklose · Patient guide</span><button id="dismiss" class="circle" aria-label="Close"><svg><use href="#close"/></svg></button></div>
  <div id="panel"></div>
</dialog>
</body>
</html>`;

export function GET() {
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
