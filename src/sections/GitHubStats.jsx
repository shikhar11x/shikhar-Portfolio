import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import SectionHeading from "../components/common/SectionHeading";

const profileUrl = "https://github.com/shikhar11x";
const contributionsUrl = "https://github-contributions-api.jogruber.de/v4/shikhar11x?y=last";

function summarizeContributions(payload) {
  const days = payload.contributions;
  const today = new Date();
  const todayKey = today.toISOString().slice(0, 10);
  const monthBuckets = Array.from({ length: 12 }, (_, index) => {
    const month = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - (11 - index), 1));
    return {
      key: month.toISOString().slice(0, 7),
      label: month.toLocaleString("en-US", { month: "short", timeZone: "UTC" }),
      count: 0,
    };
  });
  const monthIndex = new Map(monthBuckets.map((month, index) => [month.key, index]));

  days.forEach((day) => {
    const index = monthIndex.get(day.date.slice(0, 7));
    if (index !== undefined) monthBuckets[index].count += day.count;
  });

  let longestStreak = 0;
  let currentRun = 0;
  days.forEach((day) => {
    currentRun = day.count > 0 ? currentRun + 1 : 0;
    longestStreak = Math.max(longestStreak, currentRun);
  });

  let currentStreak = 0;
  let dayIndex = days.length - 1;
  if (days[dayIndex]?.date === todayKey && days[dayIndex].count === 0) dayIndex -= 1;
  while (dayIndex >= 0 && days[dayIndex].count > 0) {
    currentStreak += 1;
    dayIndex -= 1;
  }

  const busiestDay = days.reduce((busiest, day) => day.count > busiest.count ? day : busiest, days[0]);
  const firstWeekday = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  const paddedDays = [...Array(firstWeekday).fill(null), ...days];
  const labeledMonths = new Set();
  const weeks = [];
  for (let index = 0; index < paddedDays.length; index += 7) {
    const week = paddedDays.slice(index, index + 7);
    const monthStart = week.find((day) => day && day.date.slice(-2) === "01");
    let monthLabel = "";
    if (monthStart) {
      const monthKey = monthStart.date.slice(0, 7);
      if (!labeledMonths.has(monthKey)) {
        labeledMonths.add(monthKey);
        monthLabel = new Date(`${monthStart.date}T00:00:00Z`).toLocaleString("en-US", { month: "short", timeZone: "UTC" });
      }
    }
    weeks.push({ days: week, monthLabel });
  }

  return {
    total: days.reduce((sum, day) => sum + day.count, 0),
    activeDays: days.filter((day) => day.count > 0).length,
    dayCount: days.length,
    currentStreak,
    longestStreak,
    busiestDay,
    months: monthBuckets.map(({ key, label, count }) => ({ key, label, count })),
    maxMonthlyCount: Math.max(...monthBuckets.map((month) => month.count), 1),
    weeks,
  };
}

export default function GitHubStats() {
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState("");
  const [contributions, setContributions] = useState(null);
  const [contributionError, setContributionError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile() {
      try {
        const response = await fetch("https://api.github.com/users/shikhar11x", { signal: controller.signal });
        if (!response.ok) throw new Error(`GitHub profile request failed (${response.status})`);
        const data = await response.json();
        if (!data.avatar_url || !data.login) throw new Error("GitHub returned an incomplete profile");

        setProfile({
          avatarUrl: data.avatar_url,
          name: data.name?.trim() || data.login,
          login: data.login,
        });
      } catch (loadError) {
        if (loadError.name !== "AbortError") {
          setProfileError("GitHub profile details are unavailable right now.");
        }
      }
    }

    loadProfile();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadContributions() {
      try {
        const response = await fetch(contributionsUrl, { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error(`Contribution API request failed (${response.status})`);
        const payload = await response.json();
        if (!Array.isArray(payload.contributions) || payload.contributions.length === 0) {
          throw new Error("Contribution API returned no daily data");
        }
        setContributions(summarizeContributions(payload));
        setContributionError("");
      } catch (loadError) {
        if (loadError.name !== "AbortError") {
          setContributionError("Could not refresh contribution history; showing the last loaded data.");
        }
      }
    }

    loadContributions();
    const refreshTimer = window.setInterval(loadContributions, 24 * 60 * 60 * 1000);
    return () => {
      window.clearInterval(refreshTimer);
      controller.abort();
    };
  }, []);

  return (
    <section id="github-stats" className="github-section section border-t border-line">
      <div className="container-x">
        <div className="github-heading">
          <div>
            <p className="projects-kicker">Open source · GitHub</p>
            <SectionHeading title="GitHub" className="github-title mb-2" />
          </div>
          {profile ? (
            <a className="github-profile-card" href={profileUrl} target="_blank" rel="noopener noreferrer">
              <img src={profile.avatarUrl} alt="" />
              <span><strong>{profile.name}</strong><small>@{profile.login}</small></span>
              <ExternalLink size={17} aria-hidden="true" />
            </a>
          ) : (
            <a className="github-profile-link" href={profileUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={18} aria-hidden="true" />
              Visit my profile
            </a>
          )}
        </div>
        {profileError && <p className="github-status is-error" role="alert">{profileError}</p>}

        {contributions ? (
          <>
            <div className="github-contribution-panel">
              <div className="github-contribution-chart">
                <span className="github-panel-kicker">The last 12 months on GitHub</span>
                <p className="github-contribution-total">
                  <strong>{contributions.total.toLocaleString()}</strong>
                  <em> contributions</em>
                </p>
                <div className="github-month-bars" aria-label="Monthly contributions">
                  {contributions.months.map((month) => {
                    return (
                      <div className="github-month-column" key={month.key} title={`${month.label}: ${month.count} contributions`}>
                        <span className="github-month-bar" style={{ height: `${Math.max(3, (month.count / contributions.maxMonthlyCount) * 100)}%` }} />
                        <small>{month.label}</small>
                      </div>
                    );
                  })}
                </div>
              </div>
              <dl className="github-streak-stats">
                <div><dt>Current streak <span>· longest {contributions.longestStreak}</span></dt><dd>{contributions.currentStreak} days</dd></div>
                <div><dt>Days with a contribution</dt><dd>{contributions.activeDays} <small>/ {contributions.dayCount}</small></dd></div>
                <div><dt>Most active day</dt><dd>{contributions.busiestDay.count.toLocaleString()} <small>· {new Date(`${contributions.busiestDay.date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}</small></dd></div>
              </dl>
            </div>

            <div className="github-calendar-panel">
              <div className="github-calendar-heading">
                <h3>Every day, <span>in purple</span></h3>
              <small>Auto-updates daily</small>
              </div>
              <div className="github-calendar-scroll" role="region" aria-label="GitHub contributions calendar, scroll horizontally to explore" tabIndex={0}>
                <div
                  className="github-calendar-months"
                  aria-hidden="true"
                  style={{ gridTemplateColumns: `repeat(${contributions.weeks.length}, minmax(0, 1fr))` }}
                >
                  {contributions.weeks.map((week, index) => <span key={index}>{week.monthLabel}</span>)}
                </div>
                <div
                  className="github-calendar"
                  role="img"
                  aria-label={`${contributions.total} contributions over the last year`}
                  style={{ gridTemplateColumns: `repeat(${contributions.weeks.length}, minmax(0, 1fr))` }}
                >
                  {contributions.weeks.map((week, weekIndex) => (
                    <div className="github-calendar-week" key={weekIndex}>
                      {week.days.map((day, dayIndex) => (
                        <span
                          className={`github-calendar-day level-${day ? Math.min(Math.max(day.level, 0), 4) : "empty"}`}
                          title={day ? `${day.count} contribution${day.count === 1 ? "" : "s"} on ${day.date}` : ""}
                          key={day?.date || `empty-${weekIndex}-${dayIndex}`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              <div className="github-calendar-legend" aria-hidden="true">
                <span>Less</span>
                {[0, 1, 2, 3, 4].map((level) => <i className={`level-${level}`} key={level} />)}
                <span>More</span>
              </div>
            </div>
            {contributionError && <p className="github-refresh-status" role="status">{contributionError}</p>}
          </>
        ) : (
          <p className={`github-status ${contributionError ? "is-error" : ""}`} role={contributionError ? "alert" : "status"}>
            {contributionError || "Loading contribution history…"}
          </p>
        )}
      </div>
    </section>
  );
}
