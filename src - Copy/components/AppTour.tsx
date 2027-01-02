import { useEffect } from 'react';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';

interface AppTourProps {
  onClose: () => void;
  setActiveTab: (tab: string) => void;
}

export function AppTour({ onClose, setActiveTab }: AppTourProps) {
  useEffect(() => {
    const tourSteps: { tab?: string; title: string; description: string }[] = [
      {
        title: "Welcome to NODE",
        description: "NODE (Notes on Data & Equipment) is a suite of equipment and data tracking tools for precision rifle shooters. Your data is saved to your account, so it is the same on every device. This tour walks through each module. Use the buttons or arrow keys to navigate.",
      },
      {
        title: "Navigation",
        description: "Open the sidebar with the ☰ button in the top-left. Modules are grouped into Equipment, Shooting, Load Development, Maintenance and System. Click the NODE name or Home at the top of the sidebar to return to the front page, which shows an overview of your data and getting-started steps. The search box in the header (press / to jump to it) finds modules and your own entries. The sun/moon button switches between dark and light themes, and your choice is saved to your account.",
      },
      {
        tab: "rifles",
        title: "Rifles",
        description: "Log each rifle with caliber, action, chassis, trigger and trigger weight. Toggle between Bolt Action and Gas-Operated; gas guns add gas system, BCG, buffer and handguard fields. Expand a rifle to manage its barrels: add or replace a barrel, set a barrel-life warning, and enter pre-log rounds. Hover over a rifle photo to see a magnified view. Round counts come from range sessions plus Qty Out entries logged against the rifle in Ammo Inventory.",
      },
      {
        tab: "glass",
        title: "Optics",
        description: "Track rifle scopes, spotting scopes, binoculars, rangefinders, red dots and prism scopes. Cards are sorted alphabetically by type, brand and model. Upload a reticle photo for any scope, click it to zoom, or use the Change photo link to swap it.",
      },
      {
        tab: "accessories",
        title: "Accessories",
        description: "Record bipods, suppressors, chronographs, tripods, scope rings, weather meters and other support gear. Cards are sorted alphabetically by type, brand and model. Each type shows relevant fields, such as ballhead for tripods and fill type for shooting bags.",
      },
      {
        tab: "gear",
        title: "Reloading Gear",
        description: "Inventory reloading components (bullets, powder, brass, primers) and equipment (press, dies, scale, trimmer, annealer, expander mandrel die). Lot numbers are tracked per item, and cards are sorted alphabetically by type, brand and model.",
      },
      {
        tab: "ammo",
        title: "Ammo Inventory",
        description: "Track factory ammo and handload batches. Set a starting quantity, then log Qty In and Qty Out transactions (optionally against a rifle). On-hand and used totals are calculated from those entries. Enter Pre-log stock and Pre-log used for rounds from before you started using NODE; they are saved to your account. Set low-stock warnings and archive items you no longer use.",
      },
      {
        tab: "torque",
        title: "Torque Specs",
        description: "Record torque values for every fastener per rifle, such as scope rings, scope base, rail screws and chassis action screws. Choose units per entry (in-lbs, ft-lbs, Nm).",
      },
      {
        tab: "dope",
        title: "DOPE",
        description: "Build a DOPE card per rifle in MOA or MIL. Add distances individually or use +100 yd increments. Each row can be deleted on its own. Use Print 3×5 to generate a field-ready index card.",
      },
      {
        tab: "range",
        title: "Range Session",
        description: "Log conditions (temperature, humidity, wind, pressure, altitude), pick the rifle and ammo type (handload or factory), then choose a session type: Shooting Groups, Stage / Course of Fire, Zeroing / Confirmation, or DOPE Verification. For groups, upload velocity data from a Garmin or Athlon CSV for dot plots with ES, SD and mean. The History tab lists past sessions by year and date and exports to CSV.",
      },
      {
        tab: "range",
        title: "Target Analyzer",
        description: "Upload a target photo to any group, then choose Analyze. Set a scale reference by clicking two known points, then click each shot hole. The analyzer computes group size, mean radius and MOA at your distance, and the results are added to the exported image.",
      },
      {
        tab: "calendar",
        title: "Match Calendar",
        description: "Schedule competitions in a monthly calendar. Click any day to add an event and click an event to edit it. The Upcoming panel lists your next matches.",
      },
      {
        tab: "stats",
        title: "Match Statistics",
        description: "Turn your results into season statistics. Choose a season (and optionally a rifle) at the top. Use Log Match Results to enter stage scores by hand, or upload an Impact Scoring shooter report PDF and the app fills in the stages, placing and totals for you. Each stage has targets, hits, shots not fired, time and a stage type. Stats include impacts vs. misses, best and worst stage types, stages by number of hits with mean and median, performance across matches, top finishes, stage times, a season overview, and miles traveled including miles per impact. Open any match in the Match Log for a plot of every stage and its stage table. Stages only count in the stage-type charts once they are given a type.",
      },
      {
        tab: "drills",
        title: "Drill Center",
        description: "A library of precision-rifle drills covering fundamentals, zero and DOPE, wind, positions, time and stage, dry fire and match prep, starting with the five universal rules of gun safety. Search and filter, star favorites, and add your own drills. Open the par timer from any drill to set a par time, start delay, multiple warning signals and customizable start, warning and end sounds. Your drills, favorites and timer settings are saved to your account.",
      },
      {
        tab: "loads",
        title: "Load Recipes",
        description: "Document handloads: bullet, powder, charge, brass, primer, OAL, seating depth, distance from lands, CBTO and neck tension. Recipes are grouped by bullet. Star a recipe to add it to Favorites, and duplicate any recipe as a starting point.",
      },
      {
        tab: "brass-labeler",
        title: "Brass Labeler",
        description: "Create color-coded marking schemes to identify your brass and track firing counts. Choose colors for the body stripe and extractor groove, plus a shape mark on the case head. A live schematic previews the scheme, and the app generates the full firing sequence.",
      },
      {
        tab: "analysis",
        title: "Load Analysis",
        description: "Select a rifle, then filter which sessions and groups to include. Summary cards show total groups, best group, average group size, velocity SD and ES. Choose from seven plots: Velocity Trend, Shot Velocity Trace, Load Performance Matrix, Accuracy Node, Velocity Consistency, Group Size vs. Seating Depth and Velocity SD vs. Seating Depth. Y-axis controls let you set custom ranges.",
      },
      {
        tab: "cleaning",
        title: "Cleaning Log",
        description: "Choose a rifle from the dropdown, then log cleanings with date, rounds since last cleaning and notes. Entries are grouped by year.",
      },
      {
        tab: "checklists",
        title: "Checklists",
        description: "Packing, pre-stage, shooting, post-mortem and post-match checklists with sensible defaults. Check items off, add your own, reset a list to its defaults, and share a list by email or text.",
      },
      {
        tab: "notebook",
        title: "Notebook",
        description: "One place for general notes, action items, a training schedule, match notes, load development notes, an equipment wish list and range notes. Use the add button at the top right of the page to create an entry in whichever tab is open. Open action items and your next training date also appear on the front page.",
      },
      {
        tab: "settings",
        title: "Data Management",
        description: "Export a full JSON backup of your data and restore it on any device. You can also permanently delete all data here, with multiple confirmation steps to prevent accidents.",
      },
      {
        title: "You're ready",
        description: "Start by adding your rifles and gear under Equipment, then build out your load recipes and DOPE cards. After a match, log your results under Match Statistics. The front page keeps a short getting-started list. Use Submit Feedback in the menu to send suggestions to the developer. Happy shooting.",
      },
    ];

    let currentStepIndex = 0;

    const driverObj = driver({
      showProgress: true,
      animate: true,
      overlayColor: 'rgba(0,0,0,0.8)',
      stagePadding: 0,
      allowClose: true,
      popoverClass: 'node-tour-popover',
      progressText: '{{current}} of {{total}}',
      nextBtnText: 'Next →',
      prevBtnText: '← Back',
      doneBtnText: 'Get started',
      onDestroyStarted: () => {
        // Finishing the tour (Get started on the last step) returns to the home screen.
        if (currentStepIndex === tourSteps.length - 1) setActiveTab('');
        driverObj.destroy();
        onClose();
      },
      onNextClick: () => {
        currentStepIndex = Math.min(currentStepIndex + 1, tourSteps.length - 1);
        const next = tourSteps[currentStepIndex];
        if (next?.tab) setActiveTab(next.tab);
        driverObj.moveNext();
      },
      onPrevClick: () => {
        currentStepIndex = Math.max(currentStepIndex - 1, 0);
        const prev = tourSteps[currentStepIndex];
        if (prev?.tab) setActiveTab(prev.tab);
        driverObj.movePrevious();
      },
      steps: tourSteps.map(s => ({
        popover: {
          title: s.title,
          description: s.description,
          side: 'bottom' as const,
          align: 'center' as const,
        },
      })),
    });

    const style = document.createElement('style');
    style.id = 'node-tour-styles';
    style.textContent = `
      .node-tour-popover,
      .node-tour-popover * { box-sizing: border-box; }
      .node-tour-popover {
        background: #111111 !important;
        border: 1px solid #2a2a2a !important;
        border-radius: 12px !important;
        box-shadow: 0 0 40px rgba(245,158,11,0.1) !important;
        padding: 24px !important;
        max-width: 380px !important;
        min-width: 320px !important;
      }
      .node-tour-popover .driver-popover-title {
        color: #ffffff !important;
        font-size: 18px !important;
        font-weight: 700 !important;
        font-family: Oswald, sans-serif !important;
        letter-spacing: 0.05em !important;
        margin: 0 0 10px 0 !important;
        padding: 0 !important;
        background: none !important;
        text-shadow: none !important;
      }
      .node-tour-popover .driver-popover-description {
        color: #94a3b8 !important;
        font-size: 13px !important;
        line-height: 1.65 !important;
        margin: 0 !important;
        padding: 0 !important;
        background: none !important;
      }
      .node-tour-popover .driver-popover-progress-text {
        color: #94a3b8 !important;
        font-size: 11px !important;
        background: none !important;
      }
      .node-tour-popover .driver-popover-footer {
        margin-top: 20px !important;
        padding-top: 14px !important;
        border-top: 1px solid #222 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        background: none !important;
        gap: 8px !important;
      }
      .node-tour-popover .driver-popover-navigation-btns {
        display: flex !important;
        gap: 8px !important;
        background: none !important;
      }
      .node-tour-popover button {
        all: unset !important;
        cursor: pointer !important;
        font-family: Inter, sans-serif !important;
        font-size: 12px !important;
        font-weight: 600 !important;
        padding: 6px 14px !important;
        border-radius: 6px !important;
        line-height: 1.4 !important;
        display: inline-flex !important;
        align-items: center !important;
        white-space: nowrap !important;
      }
      .node-tour-popover button.driver-popover-next-btn,
      .node-tour-popover button.driver-popover-done-btn {
        background: #f59e0b !important;
        color: #0a0a0a !important;
      }
      .node-tour-popover button.driver-popover-next-btn:hover,
      .node-tour-popover button.driver-popover-done-btn:hover {
        background: #d97706 !important;
      }
      .node-tour-popover button.driver-popover-prev-btn {
        background: transparent !important;
        color: #94a3b8 !important;
        border: 1px solid #333 !important;
      }
      .node-tour-popover button.driver-popover-prev-btn:hover {
        color: #ffffff !important;
        border-color: #555 !important;
      }
      .node-tour-popover button.driver-popover-close-btn {
        background: transparent !important;
        color: #94a3b8 !important;
        padding: 4px !important;
        position: absolute !important;
        top: 12px !important;
        right: 12px !important;
        border: none !important;
      }
      .node-tour-popover button.driver-popover-close-btn:hover { color: #ffffff !important; }
      .driver-popover-arrow { display: none !important; }
    `;
    document.head.appendChild(style);

    driverObj.drive();

    return () => {
      driverObj.destroy();
      document.getElementById('node-tour-styles')?.remove();
    };
  }, []);

  return null;
}
