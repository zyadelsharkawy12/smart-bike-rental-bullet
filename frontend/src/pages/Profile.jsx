
import { useCallback, useEffect, useState } from "react";
import api from "../api/client";

const COLORS = {
  gold: "#B8812A",
  red: "#C8282B",
  surface: "#F7F5F0",
  ink: "#111111",
  muted: "#777777",
  border: "#E5E0D6",
  white: "#FFFFFF",
  green: "#238636",
};

const styles = {
  page: {
    minHeight: "100vh",
    background: COLORS.surface,
    color: COLORS.ink,
    padding: "28px 18px 50px",
    fontFamily: "Arial, sans-serif",
  },
  container: {
    maxWidth: 1000,
    margin: "0 auto",
  },
  card: {
    background: COLORS.white,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 14,
    padding: 22,
    marginBottom: 18,
  },
  label: {
    display: "block",
    fontSize: 13,
    fontWeight: 600,
    marginBottom: 7,
    color: COLORS.muted,
  },
  input: {
    width: "100%",
    padding: 12,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 8,
    fontSize: 15,
    marginBottom: 17,
    boxSizing: "border-box",
  },
  button: {
    background: COLORS.gold,
    color: COLORS.white,
    border: "none",
    borderRadius: 8,
    padding: "12px 20px",
    fontWeight: 700,
    cursor: "pointer",
  },
};

function formatNumber(value, digits = 1) {
  const number = Number(value);

  return value === null || value === undefined || value === ""
    || !Number.isFinite(number)
    ? "0"
    : number.toLocaleString(undefined, {
        maximumFractionDigits: digits,
      });
}

function StatCard({ title, value, unit }) {
  return (
    <div style={{
      background: COLORS.surface,
      border: `1px solid ${COLORS.border}`,
      borderRadius: 12,
      padding: 20,
    }}>
      <p style={{
        color: COLORS.muted,
        fontSize: 13,
        marginBottom: 10,
      }}>
        {title}
      </p>

      <strong style={{ fontSize: 25 }}>
        {formatNumber(value, 2)}
      </strong>

      <span style={{
        color: COLORS.gold,
        fontWeight: 700,
        marginLeft: 5,
        fontSize: 13,
      }}>
        {unit}
      </span>
    </div>
  );
}

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);

  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [profileResponse, statsResponse] =
        await Promise.all([
          api.get("/users/me"),
          api.get("/users/me/stats"),
        ]);

      const user = profileResponse.data?.data;
      const userStats = statsResponse.data?.data;

      if (!user) {
        throw new Error("Profile information was not returned.");
      }

      setProfile(user);
      setFullName(user.full_name || "");
      setPhoneNumber(user.phone_number || "");

      setStats(userStats || {});
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Could not load your profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

 useEffect(() => {
  let cancelled = false;

  Promise.all([
    api.get("/users/me"),
    api.get("/users/me/stats"),
  ])
    .then(([profileResponse, statsResponse]) => {
      if (cancelled) return;

      const user = profileResponse.data?.data;
      const userStats = statsResponse.data?.data;

      if (!user) {
        throw new Error("Profile information was not returned.");
      }

      setProfile(user);
      setFullName(user.full_name || "");
      setPhoneNumber(user.phone_number || "");
      setStats(userStats || {});
      setError("");
    })
    .catch((err) => {
      if (cancelled) return;

      setError(
        err.response?.data?.message ||
        err.message ||
        "Could not load your profile. Please try again."
      );
    })
    .finally(() => {
      if (!cancelled) setLoading(false);
    });

  return () => {
    cancelled = true;
  };
}, []);

  async function handleUpdate(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const trimmedName = fullName.trim();
    const trimmedPhone = phoneNumber.trim();

    if (!trimmedName || trimmedName.length > 100) {
      setError("Name must contain between 1 and 100 characters.");
      return;
    }

    if (
      trimmedPhone &&
      !/^[0-9+\-\s()]{7,20}$/.test(trimmedPhone)
    ) {
      setError("Please enter a valid phone number.");
      return;
    }

    setSaving(true);

    try {
      const response = await api.patch("/users/me", {
        full_name: trimmedName,
        phone_number: trimmedPhone || null,
      });

      const updatedUser = response.data?.data;

      if (updatedUser) {
        setProfile(updatedUser);
        setFullName(updatedUser.full_name || "");
        setPhoneNumber(updatedUser.phone_number || "");
      }

      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not update your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main style={styles.page}>
        <div style={styles.container}>
          <p>Loading your profile...</p>
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main style={styles.page}>
        <div style={styles.container}>
          <div role="alert" style={{ color: COLORS.red }}>
            {error || "Profile could not be loaded."}
          </div>

          <button
            style={styles.button}
            onClick={loadProfile}
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <div style={styles.container}>

        <header style={{ marginBottom: 25 }}>
          <h1 style={{ fontSize: 30, marginBottom: 7 }}>
            My Profile
          </h1>

          <p style={{ color: COLORS.muted }}>
            Manage your personal information and ride statistics.
          </p>
        </header>

        {error && (
          <div
            role="alert"
            style={{
              background: "#FBEAEA",
              color: COLORS.red,
              border: `1px solid ${COLORS.red}`,
              borderRadius: 9,
              padding: 13,
              marginBottom: 16,
            }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            style={{
              background: "#EAF5EA",
              color: COLORS.green,
              borderRadius: 9,
              padding: 13,
              marginBottom: 16,
            }}
          >
            {success}
          </div>
        )}

        <section style={styles.card}>
          <h2 style={{ fontSize: 21, marginBottom: 20 }}>
            Personal Information
          </h2>

          <form onSubmit={handleUpdate}>
            <label style={styles.label} htmlFor="full-name">
              Full Name
            </label>

            <input
              id="full-name"
              style={styles.input}
              type="text"
              maxLength={100}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              required
            />

            <label style={styles.label} htmlFor="email">
              Email Address
            </label>

            <input
              id="email"
              style={{
                ...styles.input,
                background: "#F0F0F0",
              }}
              type="email"
              value={profile.email || ""}
              disabled
            />

            <label style={styles.label} htmlFor="phone-number">
              Phone Number
            </label>

            <input
              id="phone-number"
              style={styles.input}
              type="tel"
              maxLength={20}
              value={phoneNumber}
              onChange={(event) => setPhoneNumber(event.target.value)}
              placeholder="Enter your phone number"
            />

            <div style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 20,
              marginBottom: 20,
            }}>
              <div>
                <small style={{ color: COLORS.muted }}>
                  Account ID
                </small>
                <p style={{ fontWeight: 700 }}>
                  {profile.user_id}
                </p>
              </div>

              <div>
                <small style={{ color: COLORS.muted }}>
                  Account Role
                </small>
                <p style={{ fontWeight: 700 }}>
                  {profile.role || "Rider"}
                </p>
              </div>

              <div>
                <small style={{ color: COLORS.muted }}>
                  Account Status
                </small>
                <p style={{ fontWeight: 700 }}>
                  {profile.account_status || "Active"}
                </p>
              </div>
            </div>

            <button
              type="submit"
              style={{
                ...styles.button,
                opacity: saving ? 0.7 : 1,
              }}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </section>

        <section style={styles.card}>
          <h2 style={{ fontSize: 21, marginBottom: 20 }}>
            My Ride Statistics
          </h2>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
            gap: 14,
          }}>
            <StatCard
              title="Total Distance"
              value={stats?.total_distance_km}
              unit="km"
            />

            <StatCard
              title="CO₂ Saved"
              value={stats?.total_co2_saved_g}
              unit="g"
            />

            <StatCard
              title="Calories Burned"
              value={stats?.total_calories_burned}
              unit="kcal"
            />
          </div>
        </section>

        <button
          type="button"
          onClick={loadProfile}
          style={{
            ...styles.button,
            background: COLORS.ink,
          }}
        >
          Refresh Profile
        </button>

      </div>
    </main>
  );
}
