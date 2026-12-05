"use client";

import { useEffect, useRef } from "react";
import Image from "@/components/ui/SiteImage";
import gsap from "gsap";
import {
  ArrowDownToLine, ArrowRight, Check, ChevronLeft, ChevronRight, Code2,
  FileText, Layers, Mic, MousePointer2, Sparkles, Tag, UserRound, Video,
} from "lucide-react";
import styles from "./ProcessScene.module.css";

function Status({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`${styles.status} ${className}`}><Check size={12} />{children}</span>;
}

function Chrome({ label, dark = false }: { label?: string; dark?: boolean }) {
  return <div className={`${styles.chrome} ${dark ? styles.darkChrome : ""}`}>
    <span className={styles.windowDots}><i /><i /><i /></span>
    {label && <span>{label}</span>}
    <span className={styles.chromeRule} />
  </div>;
}

function Enquiry() {
  return <>
    <div data-enquiry-calendar className={`${styles.panel} ${styles.calendar}`}>
      <strong>Book a call</strong>
      <div className={styles.calendarNav}><ChevronLeft size={12} /><span>Discovery call</span><ChevronRight size={12} /></div>
      <div className={styles.calendarGrid}>
        {["M", "T", "W", "T", "F"].map((day, i) => <small key={i}>{day}</small>)}
        {Array.from({ length: 20 }, (_, i) => <span key={i} className={i === 7 ? styles.selectedDate : ""}>{i + 3}</span>)}
      </div>
      <div className={styles.calendarFoot}><span className={styles.sageDot} />Let’s talk about your project</div>
    </div>
    <div data-enquiry-form className={`${styles.panel} ${styles.enquiryForm}`}>
      <strong>Project request</strong>
      <div className={styles.field}><span>Your name</span><div><span data-field-text>Your name</span></div></div>
      <div className={styles.field}><span>Work email</span><div><span data-field-text>name@company.com</span></div></div>
      <div className={styles.field}><span>Project details</span><div className={styles.messageField}><span data-field-text>An AI workflow, a website,<br />or a new identity.</span></div></div>
      <div data-submit className={styles.submit}>
        Send request <ArrowRight size={15} />
        <MousePointer2 data-submit-cursor className={styles.submitCursor} size={22} />
      </div>
    </div>
    <svg className={styles.enquiryConnection} viewBox="0 0 640 360" fill="none">
      <g className={styles.connectionWide}>
        <path data-enquiry-path="wide" className={styles.connectionTrack} d="M321 294H350Q362 294 362 282V252Q362 240 374 240H400" />
        <circle className={styles.connectionPort} cx="321" cy="294" r="2.5" />
        <circle className={styles.connectionPort} cx="400" cy="240" r="2.5" />
      </g>
      {/* Phones stack the call under the form, so the wire drops from the form's foot. */}
      <g className={styles.connectionNarrow}>
        <path data-enquiry-path="narrow" className={styles.connectionTrack} d="M82 297V387Q82 399 94 399H127" />
        <circle className={styles.connectionPort} cx="82" cy="297" r="2.5" />
        <circle className={styles.connectionPort} cx="127" cy="399" r="2.5" />
      </g>
      <circle data-enquiry-dot className={styles.connectionDot} cx="321" cy="294" r="3.5" />
    </svg>
    <DiscoveryCall />
  </>;
}

function DiscoveryCall() {
  const participants = [
    { name: "You", image: "/images/services/discovery-client-head.png" },
    { name: "Priyanshu", image: "/images/services/discovery-priyanshu-head.png" },
  ];

  return <div data-discovery-call className={`${styles.panel} ${styles.discoveryCall}`}>
    <div className={styles.callHeader}><Video size={13} /><strong>Discovery call</strong><span className={styles.callLive}><i />Live</span></div>
    <div className={styles.participants}>
      {participants.map(({ name, image }, i) => <div data-participant className={styles.participant} key={name}>
        <div className={`${styles.portrait} ${i === 1 ? styles.portraitHost : ""}`}>
          <Image src={image} alt="" fill sizes="110px" className={styles.portraitImage} />
          <span className={styles.participantName}>{name}</span>
          <span className={styles.participantMic}><Mic size={9} /></span>
        </div>
      </div>)}
    </div>
    <div className={styles.callAudio}>
      <Mic size={12} />
      <div className={styles.callWaveform}>{[5, 8, 14, 9, 20, 13, 25, 17, 10, 22, 15, 28, 18, 11, 23, 16, 8, 19, 12, 7, 13, 8, 5].map((height, i) => <i data-call-wave key={i} style={{ height }} />)}</div>
      <span>Let’s talk.</span>
    </div>
  </div>;
}

function Proposal() {
  return <div className={styles.folder}>
    <div className={styles.folderBack}><span>PROJECT FILE</span></div>
    <div data-folder-paper className={styles.folderPaper} />
    <div data-proposal-document className={`${styles.panel} ${styles.proposal}`}>
      <div className={styles.proposalTitle}><strong>Proposal</strong><ArrowDownToLine size={15} /></div>
      <p>Your project, clearly defined.</p>
      {[["Scope", "Agreed together"], ["Price", "A fixed quote"], ["Timeline", "Set before we begin"]].map(([label, value]) =>
        <div data-proposal-row className={styles.proposalRow} key={label}><span>{label}</span><b>{value}</b></div>)}
      <div data-approved className={styles.approved}><Check size={13} />Approved</div>
    </div>
    <div data-proposal-schedule className={`${styles.panel} ${styles.schedule}`}>
      <div className={styles.scheduleHeader}><strong>Project milestones</strong><span>One clear plan</span></div>
      <div className={styles.scheduleGrid}>
        <div className={styles.scheduleGuides}><i /><i /><i /><i /></div>
        {["Discovery & plan", "Design & build", "Review & launch"].map((label, i) =>
          <div className={styles.milestone} key={label}><span data-milestone-check className={styles.milestoneCheck}><Check size={10} /></span><span>{label}</span><div className={styles.barLane}><i data-milestone-bar style={{ width: ["35%", "65%", "90%"][i] }} /></div></div>)}
      </div>
      <div className={styles.scheduleFooter}>A timeline with milestones. Agreed upfront.</div>
    </div>
    <div data-folder-cover className={styles.folderCover}>
      <div className={styles.folderSpine} />
      <svg className={styles.folderPaperclip} viewBox="0 0 28 68" fill="none"><path d="M21 18V51C21 66 5 66 5 51V12C5 0 25 0 25 12V50C25 59 12 59 12 50V15" stroke="#d7dde3" strokeWidth="2" strokeLinecap="round" /></svg>
      <span className={styles.folderLabel}>FILE 02<small>PROPOSAL & MILESTONES</small></span>
      <span className={styles.folderFoot}>YOUR PROJECT, CLEARLY DEFINED.</span>
    </div>
    <div data-folder-clip className={styles.folderClip}><i /><span /></div>
  </div>;
}

const NODES = [
  { name: "Enquiry", icon: FileText },
  { name: "Classify", icon: Tag },
  { name: "Draft", icon: Sparkles },
  { name: "Review", icon: UserRound },
];

function Engine({ compact = false }: { compact?: boolean }) {
  return <div className={compact ? styles.compactEngine : styles.engine}>
    {!compact && <div className={styles.engineHeader}><span className={styles.engineIcon}><Layers size={18} /></span><strong>Automation engine</strong><span className={styles.engineLights}><i /><i /><i /></span></div>}
    <div className={styles.engineNodes}>
      <span className={styles.engineWire} /><i data-engine-packet className={styles.enginePacket} />
      {NODES.map(({ name, icon: Icon }, i) => <div data-engine-node key={name} className={`${styles.node} ${i === 2 ? styles.aiNode : ""}`}><Icon size={compact ? 15 : 21} /><span>{compact && i === 2 ? "AI" : name}</span></div>)}
      {compact && <span data-delivery-check className={styles.deliveryCheck}><Check size={13} /></span>}
    </div>
    {!compact && <div className={styles.engineFooter}><span className={styles.activity}>{[8, 15, 10, 19, 12, 7, 14].map((height, i) => <i data-activity key={i} style={{ height }} />)}</span><span className={styles.engineRules}><i /><i /></span><Status>Connected</Status></div>}
  </div>;
}

function CodePanel() {
  return <div className={styles.codePanel}><Chrome label="Code" dark />
    <div className={styles.codeFile}><Code2 size={12} />workflow.tsx</div>
    <div className={styles.codeBody}>
      {["import { flow } from './ai';", "", "export const workflow = flow({", "  input: enquiry,", "  classify: intent,", "  draft: assistant,", "  review: human,", "  sync: connectedTools,", "});"].map((line, i) => <div data-code-line key={i}><span>{i + 1}</span><code>
        {(line || " ").split(/('[^']*'|\b(?:import|from|export|const)\b)/g).map((token, j) =>
          <span key={j} className={token.startsWith("'") ? styles.syntaxString : /^(import|from|export|const)$/.test(token) ? styles.syntaxKeyword : undefined}>{token}</span>)}
      </code></div>)}
    </div><div className={styles.codeFooter}><i />All systems connected<span>UTF-8</span></div>
  </div>;
}

function Website() {
  return <div className={styles.website}>
    <div className={styles.websiteGlass}>
      <div className={styles.websiteHeader}>
        <span className={styles.websiteBrand}>Priyanshu <span>Roy</span></span>
        <div className={styles.websiteNav}><span>WORK</span><span>ABOUT</span><span>SERVICES</span><span>CONTACT</span></div>
      </div>
      <div className={styles.websiteHero}>
        <div className={styles.websiteHeroRow}><span>Built</span><span className={styles.websiteBadge}>DESIGN · CODE<br />AI SYSTEMS</span></div>
        <span className={styles.websiteHeroEnd}>Different</span>
      </div>
      <div className={styles.websiteFooter}>
        <span className={styles.websiteArrow}><ArrowRight size={18} /></span>
        <span className={styles.websiteContact}>Available worldwide<br />IST — UTC +5:30<br />Start a project</span>
        <span className={styles.websiteCopyright}>© Priyanshu Roy 2026</span>
      </div>
    </div>
  </div>;
}

function BuildCarousel() {
  return <div className={styles.carouselDeck}>
    {[0, 1].flatMap((copy) => [
      <div key={`${copy}-automation`} data-carousel-panel="automation" className={`${styles.panel} ${styles.carouselPanel} ${styles.carouselCenter}`}><Engine /></div>,
      <div key={`${copy}-code`} data-carousel-panel="code" className={`${styles.panel} ${styles.carouselPanel} ${styles.carouselLeft}`}><CodePanel /></div>,
      <div key={`${copy}-website`} data-carousel-panel="website" className={`${styles.panel} ${styles.carouselPanel} ${styles.carouselRight}`}><Website /></div>,
    ])}
  </div>;
}

function Identity() {
  return <div className={styles.identity}>
    <div className={styles.identityMark}><i /><i /><i /></div><span className={styles.typeSample}>Aa</span>
    <div className={styles.swatches}><i /><i /><i /></div>
    <span className={styles.identityCaption}>Identity, in every detail.</span>
  </div>;
}

function AutomationNetwork() {
  const connections = [
    "M45 60C45 44 84 49 84 27",
    "M112 60V27",
    "M179 60C179 44 140 49 140 27",
  ];
  return <svg className={styles.automationNetwork} viewBox="0 0 224 100" preserveAspectRatio="xMidYMin" fill="none">
    <defs>
      <linearGradient id="handoff-node" x1="0" y1="0" x2="0.4" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor="#697180" /><stop offset="1" stopColor="#242d3c" />
      </linearGradient>
    </defs>
    <g stroke="#c8cfdb" strokeWidth="1">
      {connections.map((d) => <path key={d} d={d} />)}
    </g>
    <g className={styles.networkPulses}>
      {connections.map((d) => <path key={d} className={styles.networkPulse} d={d} pathLength="100" />)}
    </g>
    <rect x="54" y="-14" width="116" height="42" rx="8" fill="#fff" stroke="#d1d7e0" />
    <foreignObject x="54" y="0" width="116" height="28">
      <div className={styles.networkBrand}>
        <span className={styles.networkBrandIcon}><Layers size={13} /></span>
        <span>Automation</span>
      </div>
    </foreignObject>
    {[45, 112, 179].map((x) => <circle key={x} cx={x} cy="77" r="17" fill="url(#handoff-node)" stroke="#ffffff40" />)}
    <Code2 x="35" y="67" width="20" height="20" color="#fff" />
    <Sparkles x="102" y="67" width="20" height="20" color="#fff" />
    <Check x="169" y="67" width="20" height="20" color="#fff" />
  </svg>;
}

function Delivery() {
  return <div className={styles.handoff}>
    <div className={`${styles.panel} ${styles.handoffWebsite}`}>
      <div data-handoff-slide="website" className={styles.handoffSlide}><Website /></div>
      <div data-handoff-slide="automation" className={`${styles.handoffSlide} ${styles.handoffAutomationPreview}`}><AutomationNetwork /></div>
      <div data-handoff-slide="code" className={`${styles.handoffSlide} ${styles.handoffCodePreview}`}><CodePanel /></div>
    </div>
    {/* Retained for a later return to the identity variation. */}
    <div hidden><Identity /></div>
  </div>;
}

type Select = ReturnType<typeof gsap.utils.selector>;

function animateCarousel(tl: gsap.core.Timeline, select: Select) {
  const panels = select("[data-carousel-panel]");
  const conveyor = { progress: 0 };
  const smallScreen = window.matchMedia("(max-width: 699px)");
  const render = () => {
    // Phones draw the panels larger, so they sit further apart to stay clear
    // of each other; the arc is stretched to match so the curve keeps its shape.
    const gap = smallScreen.matches ? 275 : 230;
    const stretch = gap / 230;
    panels.forEach((panel, i) => {
      const offset = [0, -gap, gap][i % 3] + Math.floor(i / 3) * gap * 3;
      // Wrap outside the card, keeping adjacent previews evenly spaced.
      const x = ((offset + conveyor.progress * gap * 6 + gap * 3) % (gap * 6)) - gap * 3;
      const arcX = x / stretch;
      gsap.set(panel, {
        xPercent: -50, x, y: 40 + 0.00065 * arcX * arcX,
        rotation: Math.atan(0.0013 * arcX) * 180 / Math.PI,
        scale: smallScreen.matches ? 0.68 : 0.54,
        autoAlpha: 1, force3D: false,
      });
    });
  };
  render();
  tl.fromTo(conveyor, { progress: 0 }, { progress: 1, duration: 36, ease: "none", onUpdate: render }, 0);
}

/** A fixed-size artboard scales only when its container resizes.
 * Each visible scene plays its own transform and opacity animation. */
export default function ProcessScene({ step }: { step: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const fit = () => root.style.setProperty("--scene-scale", String(root.clientWidth / 640));
    fit();
    const resize = new ResizeObserver(fit);
    resize.observe(root);
    const media = gsap.matchMedia(root);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const select = gsap.utils.selector(root);
      const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: step >= 2 ? 0 : 1.6, defaults: { ease: "power2.inOut", duration: 0.9 } });
      if (step === 0) {
        const narrow = window.matchMedia("(max-width: 699px)").matches;
        const path = root.querySelector<SVGPathElement>(`[data-enquiry-path="${narrow ? "narrow" : "wide"}"]`)!;
        const dot = root.querySelector<SVGCircleElement>("[data-enquiry-dot]")!;
        const length = path.getTotalLength();
        const packet = { progress: 0 };
        tl.fromTo(select("[data-submit-cursor]"), { opacity: 0, x: 20, y: 16 }, { opacity: 1, x: 0, y: 0, duration: 0.55 }, 1.4)
          .to(select("[data-submit]"), { scale: 0.94, duration: 0.16, repeat: 1, yoyo: true }, 2)
          .to(select("[data-submit-cursor]"), { opacity: 0, duration: 0.25 }, 2.3)
          .fromTo(dot, { opacity: 0 }, { opacity: 1, duration: 0.15 }, 2.3)
          .fromTo(packet, { progress: 0 }, {
            progress: 1, duration: 1.4, ease: "none",
            onUpdate: () => {
              const point = path.getPointAtLength(packet.progress * length);
              gsap.set(dot, { attr: { cx: point.x, cy: point.y } });
            },
          }, 2.35)
          .to(dot, { opacity: 0, duration: 0.3 }, 3.75)
          .fromTo(select("[data-call-wave]"), { scaleY: 0.3, backgroundColor: "#626c7c" }, {
            scaleY: 1, backgroundColor: "#397cdb", transformOrigin: "center", duration: 0.5,
            stagger: { each: 0.035, from: "center" }, repeat: 5, yoyo: true, ease: "sine.inOut",
          }, 3.75);
      } else if (step === 1) {
        tl.set(select("[data-folder-cover]"), { zIndex: 6 }, 0)
          .fromTo(select(`.${styles.folder}`), { x: -65 }, { x: 16, duration: 1.6, ease: "power3.inOut" }, 0.9)
          .fromTo(select("[data-folder-clip]"), { x: -45, y: -60, rotation: 0, scaleX: -1, scaleY: 1 }, { x: 0, y: 0, rotation: 20, scaleX: -1, scaleY: 1, duration: 0.75 }, 0.4)
          .fromTo(select("[data-folder-cover]"), { rotationY: 0 }, { rotationY: -150, duration: 1.6, ease: "power3.inOut" }, 0.9)
          .fromTo(select(`.${styles.folderLabel}, .${styles.folderFoot}`), { opacity: 1 }, { opacity: 0, duration: 0.35 }, 1.3)
          .set(select("[data-folder-cover]"), { zIndex: 2 }, 1.8)
          .fromTo(select("[data-folder-paper]"), { y: 16, scaleY: 0.91, rotation: 0 }, { y: 0, scaleY: 1, rotation: 2, duration: 1.3 }, 1.65)
          .fromTo(select("[data-proposal-document]"), { x: 110, y: -35, rotation: 0 }, { x: 0, y: 0, rotation: -6, duration: 1.5 }, 1.65)
          .fromTo(select("[data-proposal-schedule]"), { x: -80, y: -25, rotation: 0 }, { x: 0, y: 0, rotation: 5, duration: 1.5 }, 1.8)
          .fromTo(select("[data-proposal-row]"), { opacity: 0.25, y: 4 }, { opacity: 1, y: 0, stagger: 0.18 }, 0.2)
          .fromTo(select("[data-milestone-bar]"), { scaleX: 0.03 }, { scaleX: 1, transformOrigin: "left center", stagger: 0.35 }, 0.8)
          .fromTo(select("[data-milestone-check]"), { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, stagger: 0.4, duration: 0.4 }, 1.3)
          .fromTo(select("[data-approved]"), { y: 5, opacity: 0 }, { y: 0, opacity: 1 }, 3.1)
          // Pack every sheet before bringing the cover and clip back.
          .to(select("[data-proposal-document]"), { x: 110, y: -35, rotation: 0, duration: 1.3 }, 6)
          .to(select("[data-proposal-schedule]"), { x: -80, y: -25, rotation: 0, duration: 1.3 }, 6.1)
          .to(select("[data-folder-paper]"), { y: 16, scaleY: 0.91, rotation: 0, duration: 1.3 }, 6.1)
          .set(select("[data-folder-cover]"), { zIndex: 6 }, 7.5)
          .to(select(`.${styles.folder}`), { x: -65, duration: 1.6, ease: "power3.inOut" }, 7.5)
          .to(select("[data-folder-cover]"), { rotationY: 0, duration: 1.6, ease: "power3.inOut" }, 7.5)
          .to(select(`.${styles.folderLabel}, .${styles.folderFoot}`), { opacity: 1, duration: 0.35 }, 8.6)
          .to(select("[data-folder-clip]"), { x: -45, y: -60, rotation: 0, duration: 0.75 }, 9.15);
      } else if (step === 2) animateCarousel(tl, select);
      else {
        const slides = select("[data-handoff-slide]");
        slides.forEach((slide, i) => tl.set(slide, { opacity: i === 0 ? 1 : 0 }, 0));
        [7, 15, 23].forEach((at, i) => {
          tl.to(slides[i], { opacity: 0, duration: 1 }, at)
            .to(slides[(i + 1) % 3], { opacity: 1, duration: 1 }, at);
        });
      }
      if (step < 2) tl.to({}, { duration: 1.2 });
      let visible = false;
      let manualTarget: boolean | null = null;
      let manualTween: gsap.core.Tween | null = null;
      const toggleFolder = () => {
        if (step !== 1) return;
        // A tap takes control of the playhead, even during the opening sequence.
        const currentlyOpen = manualTarget ?? (tl.time() > 0.05 && tl.time() < 6);
        manualTarget = !currentlyOpen;
        root.setAttribute("aria-pressed", String(manualTarget));
        manualTween?.kill();
        tl.pause();
        manualTween = tl.tweenTo(manualTarget ? 4.8 : 0, {
          ease: "power2.inOut",
          onComplete: () => { manualTween = null; tl.pause(); },
        });
      };
      const onFolderKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggleFolder();
        }
      };
      if (step === 1) {
        root.addEventListener("click", toggleFolder);
        root.addEventListener("keydown", onFolderKeyDown);
      }
      const sync = () => {
        const playing = visible && !document.hidden;
        root.dataset.playing = String(playing);
        if (manualTarget === null) {
          if (playing) tl.play();
          else tl.pause();
        } else if (!playing) manualTween?.pause();
        else manualTween?.resume();
      };
      const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: 0.05 });
      intersection.observe(root);
      document.addEventListener("visibilitychange", sync);
      sync();
      return () => {
        intersection.disconnect();
        document.removeEventListener("visibilitychange", sync);
        root.removeEventListener("click", toggleFolder);
        root.removeEventListener("keydown", onFolderKeyDown);
        manualTween?.kill();
        delete root.dataset.playing;
        // Per-frame arc positions must also reset when reduced motion is enabled.
        root.querySelectorAll<HTMLElement>("[data-carousel-panel]").forEach((panel) => {
          ["transform", "opacity", "visibility"].forEach((property) => panel.style.removeProperty(property));
        });
      };
    });
    return () => { resize.disconnect(); media.revert(); };
  }, [step]);

  return <div ref={ref} data-process-scene={step + 1} className={styles.scene}
    aria-hidden={step === 1 ? undefined : true}
    role={step === 1 ? "button" : undefined}
    tabIndex={step === 1 ? 0 : undefined}
    aria-label={step === 1 ? "Open or close the project proposal" : undefined}
    aria-pressed={step === 1 ? false : undefined}>
    <div className={styles.artboard}>
      {step === 0 ? <Enquiry /> : step === 1 ? <Proposal /> : step === 2 ? <BuildCarousel /> : <Delivery />}
    </div>
  </div>;
}
