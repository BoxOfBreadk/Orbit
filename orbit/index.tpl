<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Orbit | Student opportunities</title>
<style>@@css@@</style>
</head>
<body>
<noscript>Orbit needs JavaScript. Open the hosted app in a browser to take the quiz.</noscript>
<main id="onboarding" hidden>
  <div class="quiz-card">
    <aside class="intro">
      <div class="wordmark"><i data-i="planet-fill"></i>Orbit</div>
      <div class="welcome">
        <h2>Welcome to Orbit!</h2>
        <p>Tell us a little about yourself to find scholarships, internships, and learning resources that fit your goals.</p>
      </div>
    </aside>
    <div id="quiz">
      <div class="row"><span id="stepCount"></span><button type="button" id="leave">Skip for now</button></div>
      <div id="progress" aria-hidden="true"></div>
      <div id="question"></div>
      <div class="quiz-actions">
        <button type="button" id="prev"><i data-i="arrow-left"></i>Back</button>
        <button type="button" id="skip">Skip question</button>
        <button type="button" class="primary" id="next"><span>Continue</span><i data-i="arrow-right"></i></button>
      </div>
    </div>
  </div>
  <p class="storage"><i data-i="lock-key"></i><span>Your profile is saved here. Orbit uses your level, goals, interests and skills for web searches.</span></p>
</main>
<div id="directory" hidden>
<header><div class="container top">
<button id="home" class="wordmark" aria-label="Orbit home"><i data-i="planet-fill"></i>Orbit</button>
<nav aria-label="Main navigation">
<button data-page="0"><i data-i="compass"></i>Discover</button>
<button data-page="1"><i data-i="bookmark-simple"></i>Saved</button>
<button data-page="2"><i data-i="list-checks"></i>My plan</button>
</nav>
<button class="user" id="user"><span id="avatar"></span><span id="username"></span><i data-i="caret-down"></i></button>
</div></header>
<main class="container">
<section id="hero">
<h1>Explore opportunities</h1>
<p>Find scholarships, internships, and learning resources.</p>
<div id="search" role="search"><i data-i="magnifying-glass"></i><input type="search" aria-label="Search opportunities" id="query" maxlength="200" placeholder="Search by keyword, interest, or organization" autocomplete="off"><button id="runSearch" type="button" class="primary">Search</button></div>
</section>
<section id="heading" hidden></section>
<section class="toolbar">
<div class="tabs" role="group" aria-label="Category">
<button data-type="0"><i data-i="squares-four"></i>All</button>
<button data-type="1"><i data-i="graduation-cap"></i>Scholarships</button>
<button data-type="2"><i data-i="briefcase"></i>Internships</button>
<button data-type="3"><i data-i="books"></i>Resources</button>
</div>
<div class="tools">
<button id="filter"><i data-i="sliders-horizontal"></i><span>Filters</span></button>
<label class="sort"><i data-i="arrows-down-up"></i><span id="sortLabel">Featured</span><i data-i="caret-down"></i>
<select id="sort" aria-label="Sort opportunities"><option>Featured</option><option>For you</option><option>Deadline</option><option>A to Z</option></select></label>
</div>
</section>
<section id="webPanel" aria-label="Web search" aria-live="polite" hidden></section>
<div id="summary" role="status"></div>
<div id="results"></div>
<footer>Check each provider’s website for current dates and eligibility. <button id="about">About Orbit</button></footer>
</main>
</div>
<dialog id="dialog" aria-labelledby="modalTitle"></dialog>
<div id="toast" role="status" hidden></div>
<script>
const icons=@@icons@@, logos=@@logos@@;
@@data@@
@@retrieval@@
@@js@@
@@quiz@@
connectSearch();
</script>
<!--
@@licenses@@
-->
</body>
</html>
