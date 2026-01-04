let lastMinute = null;

function setup() {
  createCanvas(windowWidth, windowHeight);
  angleMode(DEGREES);
  noFill();
  strokeCap(ROUND);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function draw() {
  background(11, 11, 16);

  // --- Time values ---
  const h24 = hour();        // 0..23
  const m = minute();        // 0..59
  const s = second();        // 0..59

  if (lastMinute === null) lastMinute = m;
  if (m !== lastMinute) {
    console.log(m);
    lastMinute = m;
  }

  const hour12 = h24 % 12;              // 0..11
  const hourProg = (hour12 + m / 60) / 12;
  const minProg = (m + s / 60) / 60;
  const secProg = s / 60;

  // --- Layout ---
  translate(width / 2, height / 2);

  const R = min(width, height) * 0.33;
  const ringHour = R * 1.05;
  const ringMin  = R * 0.80;
  const ringSec  = R * 0.55;

  // --- Subtle background glow grid ---
  drawSoftGrid();

  // --- 1) HOUR: a thick arc on outer ring ---
  const hourAngle = -90 + 360 * hourProg;

  stroke(180, 190, 255, 200);
  strokeWeight(18);
  const arcLen = map(hour12, 0, 11, 45, 300);
  arc(0, 0, ringHour * 2, ringHour * 2, hourAngle - arcLen / 2, hourAngle + arcLen / 2);

  stroke(220, 225, 255, 220);
  strokeWeight(6);
  drawRadialTick(ringHour, hourAngle, 20);

  drawLabel("HOUR", ringHour + 28, hourAngle);

  // --- 2) MINUTE: segmented halo + lantern orbit ---
  drawMinuteHalo(ringMin, m);

  const minAngle = -90 + 360 * minProg;
  const lanternHue = map(m, 0, 59, 180, 330);
  const lanternR = map(sin(lanternHue), -1, 1, 90, 255);
  const lanternG = map(sin(lanternHue + 120), -1, 1, 90, 255);
  const lanternB = map(sin(lanternHue + 240), -1, 1, 90, 255);

  stroke(120, 120, 150, 90);
  strokeWeight(2);
  ellipse(0, 0, ringMin * 2, ringMin * 2);

  const lx = ringMin * cos(minAngle);
  const ly = ringMin * sin(minAngle);

  noStroke();
  for (let i = 10; i >= 1; i--) {
    const a = map(i, 10, 1, 10, 90);
    fill(lanternR, lanternG, lanternB, a);
    circle(lx, ly, i * 7);
  }

  stroke(255, 255, 255, 220);
  strokeWeight(2);
  fill(lanternR, lanternG, lanternB, 180);
  circle(lx, ly, 18);

  stroke(lanternR, lanternG, lanternB, 220);
  strokeWeight(4);
  line(0, 0, lx, ly);

  drawLabel("MIN", ringMin + 22, minAngle);

  // --- 3) SECOND: tiny spark orbiting faster on inner ring ---
  const secAngle = -90 + 360 * secProg;

  stroke(160, 255, 210, 120);
  strokeWeight(2);
  ellipse(0, 0, ringSec * 2, ringSec * 2);

  const sx = ringSec * cos(secAngle);
  const sy = ringSec * sin(secAngle);

  noFill();
  stroke(160, 255, 210, 140);
  strokeWeight(3);
  arc(0, 0, ringSec * 2, ringSec * 2, secAngle - 25, secAngle);

  noStroke();
  fill(160, 255, 210, 220);
  circle(sx, sy, 8);

  drawLabel("SEC", ringSec + 18, secAngle);

  drawDebugTime(h24, m, s);
}

// ---------------- Helpers ----------------

function drawRadialTick(radius, ang, length) {
  const x1 = (radius - length) * cos(ang);
  const y1 = (radius - length) * sin(ang);
  const x2 = radius * cos(ang);
  const y2 = radius * sin(ang);
  line(x1, y1, x2, y2);
}

function drawMinuteHalo(radius, m) {
  // 60 segments around the ring; segments <= current minute are brighter.
  const total = 60;
  const segAngle = 360 / total;

  for (let i = 0; i < total; i++) {
    const a = -90 + i * segAngle;
    const x1 = (radius - 10) * cos(a);
    const y1 = (radius - 10) * sin(a);
    const x2 = radius * cos(a);
    const y2 = radius * sin(a);

    const isPassed = i <= m;
    strokeWeight(isPassed ? 4 : 2);
    if (isPassed) {
      stroke(255, 210, 140, 200);
    } else {
      stroke(90, 90, 120, 80);
    }
    line(x1, y1, x2, y2);
  }
}

function drawSoftGrid() {
  push();
  // Draw in screen space (undo translate)
  translate(-width / 2, -height / 2);
  stroke(255, 255, 255, 6);
  strokeWeight(1);
  const step = 60;
  for (let x = 0; x <= width; x += step) line(x, 0, x, height);
  for (let y = 0; y <= height; y += step) line(0, y, width, y);
  pop();
}

function drawLabel(textStr, r, ang) {
  push();
  const x = r * cos(ang);
  const y = r * sin(ang);
  noStroke();
  fill(255, 255, 255, 120);
  textSize(12);
  textAlign(CENTER, CENTER);
  text(textStr, x, y);
  pop();
}

function drawDebugTime(h, m, s) {
  push();
  resetMatrix();
  noStroke();
  fill(255, 255, 255, 160);
  textSize(14);
  textAlign(LEFT, TOP);
  text(`Time: ${nf(h,2)}:${nf(m,2)}:${nf(s,2)}`, 12, 12);
  pop();
}