import { useEffect, useMemo, useState } from "react";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const CATEGORY_OPTIONS = ["Academic", "Hostel", "Transport", "Other"];
const STATUS_OPTIONS = ["Pending", "Resolved"];

const createInitialForm = () => ({
  title: "",
  description: "",
  category: CATEGORY_OPTIONS[0],
  status: STATUS_OPTIONS[0],
  date: new Date().toISOString().slice(0, 10)
});

const formatDate = (value) => {
  if (!value) {
    return "--";
  }

  return new Date(value).toLocaleDateString();
};

const DashboardPage = () => {
  const { user } = useAuth();
  const [grievances, setGrievances] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState(createInitialForm);
  const [editingId, setEditingId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState("");
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const loadGrievances = async () => {
      setIsLoading(true);
      setError("");

      try {
        const endpoint = searchTerm.trim() ? "/grievances/search" : "/grievances";
        const config = searchTerm.trim()
          ? {
              params: { title: searchTerm.trim() },
              signal: controller.signal
            }
          : { signal: controller.signal };
        const { data } = await api.get(endpoint, config);

        setGrievances(data);
      } catch (requestError) {
        if (requestError.name === "CanceledError" || requestError.code === "ERR_CANCELED") {
          return;
        }

        setError(requestError.response?.data?.message || "Unable to load grievances right now.");
      } finally {
        setIsLoading(false);
      }
    };

    const timeoutId = window.setTimeout(loadGrievances, 250);

    return () => {
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [searchTerm]);

  const summary = useMemo(() => {
    return grievances.reduce(
      (accumulator, grievance) => {
        accumulator.total += 1;

        if ((grievance.status || "Pending").toLowerCase() === "resolved") {
          accumulator.resolved += 1;
        } else {
          accumulator.pending += 1;
        }

        return accumulator;
      },
      {
        total: 0,
        pending: 0,
        resolved: 0
      }
    );
  }, [grievances]);

  const handleChange = ({ target }) => {
    setFormData((current) => ({
      ...current,
      [target.name]: target.value
    }));
  };

  const resetForm = () => {
    setFormData(createInitialForm());
    setEditingId("");
    setFormError("");
  };

  const refreshGrievances = async () => {
    const endpoint = searchTerm.trim() ? "/grievances/search" : "/grievances";
    const config = searchTerm.trim() ? { params: { title: searchTerm.trim() } } : undefined;
    const { data } = await api.get(endpoint, config);
    setGrievances(data);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    setIsSaving(true);

    try {
      if (editingId) {
        await api.put(`/grievances/${editingId}`, formData);
      } else {
        await api.post("/grievances", formData);
      }

      await refreshGrievances();
      resetForm();
    } catch (requestError) {
      setFormError(requestError.response?.data?.message || "Unable to save grievance right now.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (grievance) => {
    setEditingId(grievance._id);
    setFormError("");
    setFormData({
      title: grievance.title || "",
      description: grievance.description || "",
      category: grievance.category || CATEGORY_OPTIONS[0],
      status: grievance.status || STATUS_OPTIONS[0],
      date: grievance.date ? new Date(grievance.date).toISOString().slice(0, 10) : ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (grievanceId) => {
    setError("");
    setIsDeletingId(grievanceId);

    try {
      await api.delete(`/grievances/${grievanceId}`);
      await refreshGrievances();

      if (editingId === grievanceId) {
        resetForm();
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to delete grievance right now.");
    } finally {
      setIsDeletingId("");
    }
  };

  return (
    <section className="dashboard-layout">
      <div className="dashboard-stack">
        <div className="panel dashboard-hero">
          <div>
            <div className="eyebrow">Student workspace</div>
            <h1>Dashboard</h1>
            <p>Welcome back, {user?.name || "Student"}. Submit, track, and manage your grievances here.</p>
          </div>
          <div className="dashboard-meta">
            <p>
              <strong>Email</strong>
              <span>{user?.email}</span>
            </p>
            <p>
              <strong>Account</strong>
              <span>Authenticated</span>
            </p>
          </div>
        </div>

        <div className="dashboard-summary-grid">
          <article className="panel stat-panel">
            <span>Total</span>
            <strong>{summary.total}</strong>
          </article>
          <article className="panel stat-panel">
            <span>Pending</span>
            <strong>{summary.pending}</strong>
          </article>
          <article className="panel stat-panel">
            <span>Resolved</span>
            <strong>{summary.resolved}</strong>
          </article>
        </div>

        <div className="dashboard-grid">
          <section className="panel form-panel">
            <div className="section-heading">
              <div>
                <h2>{editingId ? "Update grievance" : "Submit grievance"}</h2>
                <p>Keep the details clear so the issue can be reviewed quickly.</p>
              </div>
            </div>

            <form className="grievance-form" onSubmit={handleSubmit}>
              <label>
                <span>Title</span>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Network issue in hostel block"
                  required
                />
              </label>

              <label>
                <span>Description</span>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the problem, location, and any recent updates."
                  rows="5"
                  required
                />
              </label>

              <div className="form-grid">
                <label>
                  <span>Category</span>
                  <select name="category" value={formData.category} onChange={handleChange}>
                    {CATEGORY_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span>Status</span>
                  <select name="status" value={formData.status} onChange={handleChange}>
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label>
                <span>Date</span>
                <input type="date" name="date" value={formData.date} onChange={handleChange} />
              </label>

              {formError ? <p className="form-error">{formError}</p> : null}

              <div className="form-actions">
                <button type="submit" className="primary-button" disabled={isSaving}>
                  {isSaving ? "Saving..." : editingId ? "Update grievance" : "Submit grievance"}
                </button>
                {editingId ? (
                  <button type="button" className="secondary-button" onClick={resetForm}>
                    Cancel
                  </button>
                ) : null}
              </div>
            </form>
          </section>

          <section className="panel list-panel">
            <div className="section-heading section-heading-row">
              <div>
                <h2>Your grievances</h2>
                <p>Search by title and manage existing entries.</p>
              </div>
              <label className="search-field">
                <span className="sr-only">Search grievances</span>
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search by title"
                />
              </label>
            </div>

            {isLoading ? <p className="dashboard-empty">Loading grievances...</p> : null}
            {!isLoading && error ? <p className="form-error">{error}</p> : null}

            {!isLoading && !error && grievances.length === 0 ? (
              <div className="dashboard-empty">
                <h3>{searchTerm.trim() ? "No matching grievances" : "No grievances yet"}</h3>
                <p>
                  {searchTerm.trim()
                    ? "Try a different title keyword or clear the search."
                    : "Your submitted complaints and requests will show up here once they are created."}
                </p>
              </div>
            ) : null}

            {!isLoading && !error && grievances.length > 0 ? (
              <div className="grievance-list">
                {grievances.map((grievance) => (
                  <article className="grievance-item" key={grievance._id}>
                    <div className="grievance-row grievance-actions-row">
                      <div>
                        <h3>{grievance.title}</h3>
                        <div className="grievance-tags">
                          <span className="meta-badge">{grievance.category}</span>
                          <span
                            className={`status-badge ${
                              grievance.status === "Resolved" ? "status-badge-resolved" : ""
                            }`}
                          >
                            {grievance.status || "Pending"}
                          </span>
                        </div>
                      </div>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => handleEdit(grievance)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="danger-button"
                          onClick={() => handleDelete(grievance._id)}
                          disabled={isDeletingId === grievance._id}
                        >
                          {isDeletingId === grievance._id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </div>
                    <p>{grievance.description}</p>
                    <div className="grievance-row grievance-meta-row">
                      <span>Created {formatDate(grievance.date || grievance.createdAt)}</span>
                      <span>Updated {formatDate(grievance.updatedAt)}</span>
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </section>
  );
};

export default DashboardPage;
