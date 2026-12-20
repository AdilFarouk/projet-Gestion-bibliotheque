import { useEffect, useState, type FormEvent } from 'react';
import { livreApi } from './services/livreApi';
import type { Livre, LivrePayload } from './types/livre';

type PageKey = 'dashboard' | 'livres' | 'parametres';

interface LibrarySettings {
  // Identité & contact
  nomBibliotheque: string;
  emailContact: string;
  telephone: string;
  horairesOuverture: string;
  // Gestion du catalogue & stock
  seuilStockFaible: number;
  devise: string;
  // Règles d'emprunt & retards
  dureeEmpruntJours: number;
  maxLivresParLecteur: number;
  maxProlongations: number;
  penaliteParJour: number;
  delaiGraceJours: number;
  // Options générales
  notificationsActives: boolean;
  autoriserReservations: boolean;
  rappelsAvantEcheance: boolean;
}

const defaultSettings: LibrarySettings = {
  nomBibliotheque: 'Bibliothèque Admin',
  emailContact: 'contact@bibliotheque.ma',
  telephone: '05 24 00 00 00',
  horairesOuverture: 'Lun - Ven : 08h30 à 18h30',
  seuilStockFaible: 5,
  devise: 'DH',
  dureeEmpruntJours: 14,
  maxLivresParLecteur: 3,
  maxProlongations: 1,
  penaliteParJour: 5,
  delaiGraceJours: 2,
  notificationsActives: true,
  autoriserReservations: true,
  rappelsAvantEcheance: true,
};

const initialForm: LivrePayload = {
  titre: '',
  auteur: '',
  prix: 0,
  quantite: 0,
};

export default function App() {
  const [activePage, setActivePage] = useState<PageKey>('dashboard');
  const [livres, setLivres] = useState<Livre[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [settings, setSettings] = useState<LibrarySettings>(() => {
    const saved = localStorage.getItem('biblio_settings');
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
  });

  const [showModal, setShowModal] = useState<boolean>(false);
  const [form, setForm] = useState<LivrePayload>(initialForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState<string>('');

  const fetchLivres = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await livreApi.getAll();
      setLivres(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger les livres pour le moment.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLivres();
  }, []);

  const showSuccess = (message: string) => {
    setSuccess(message);
    setTimeout(() => setSuccess(null), 3500);
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setError(null);
    setShowModal(true);
  };

  const openEditModal = (livre: Livre) => {
    setEditingId(livre.id);
    setForm({
      titre: livre.titre,
      auteur: livre.auteur,
      prix: livre.prix,
      quantite: livre.quantite,
    });
    setError(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setForm(initialForm);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      const payload: LivrePayload = {
        titre: form.titre.trim(),
        auteur: form.auteur.trim(),
        prix: Number(form.prix),
        quantite: Number(form.quantite),
      };

      if (editingId !== null) {
        await livreApi.update(editingId, payload);
        showSuccess('Livre modifié avec succès !');
      } else {
        await livreApi.create(payload);
        showSuccess('Livre ajouté avec succès !');
      }

      closeModal();
      await fetchLivres();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce livre ?')) return;
    try {
      setError(null);
      await livreApi.remove(id);
      showSuccess('Livre supprimé avec succès !');
      await fetchLivres();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la suppression.');
    }
  };

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    localStorage.setItem('biblio_settings', JSON.stringify(settings));
    showSuccess('Règles de la bibliothèque enregistrées avec succès !');
  };

  const filteredLivres = livres.filter(
    (l) =>
      l.titre.toLowerCase().includes(search.toLowerCase()) ||
      l.auteur.toLowerCase().includes(search.toLowerCase())
  );

  // Statistiques dynamiques
  const seuil = Number(settings.seuilStockFaible);
  const totalLivres = livres.length;
  const totalExemplaires = livres.reduce((sum, l) => sum + Number(l.quantite), 0);
  const valeurStock = livres.reduce((sum, l) => sum + Number(l.prix) * Number(l.quantite), 0);
  const stockFaibleLivres = livres.filter((l) => Number(l.quantite) < seuil);
  const stockFaible = stockFaibleLivres.length;
  const livresDisponibles = totalLivres - stockFaible;
  const pctDispo = totalLivres > 0 ? Math.round((livresDisponibles / totalLivres) * 100) : 0;

  const maxQuantite = Math.max(...livres.map((l) => Number(l.quantite)), 1);
  const maxValeur = Math.max(...livres.map((l) => Number(l.prix) * Number(l.quantite)), 1);
  const prixMoyen = totalLivres > 0 ? livres.reduce((sum, l) => sum + Number(l.prix), 0) / totalLivres : 0;
  const topLivresValeur = [...livres]
    .sort((a, b) => Number(b.prix) * Number(b.quantite) - Number(a.prix) * Number(a.quantite))
    .slice(0, 4);

  const pageTitles: Record<PageKey, { title: string; subtitle: string }> = {
    dashboard: {
      title: 'Tableau de Bord',
      subtitle: 'Suivi global des ouvrages et indicateurs de la bibliothèque',
    },
    livres: {
      title: 'Gestion des Livres',
      subtitle: 'Consultation, ajout et suivi des ouvrages du catalogue',
    },
    parametres: {
      title: 'Paramètres',
      subtitle: 'Règles de fonctionnement, d’emprunt et de gestion des stocks',
    },
  };

  return (
    <div className="d-flex flex-column flex-lg-row">
      {/* === SIDEBAR GAUCHE === */}
      <aside className="sidebar p-3 d-flex flex-column">
        <div className="d-flex align-items-center gap-3 mb-4 px-1 pt-1">
          <div className="sidebar-logo">
            <i className="bi bi-book fs-5"></i>
          </div>
          <div>
            <div className="fw-bold text-white lh-sm">{settings.nomBibliotheque}</div>
            <div className="small d-flex align-items-center gap-1" style={{ color: '#4ade80' }}>
              <span style={{ fontSize: '0.5rem' }}>●</span> Ouverte
            </div>
          </div>
        </div>

        <div className="user-card p-3 mb-4 d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-2">
            <div
              className="rounded-circle bg-light text-dark fw-bold d-flex align-items-center justify-content-center"
              style={{ width: '38px', height: '38px', fontSize: '0.9rem' }}
            >
              AF
            </div>
            <div>
              <div className="text-white fw-semibold small lh-sm">Adil Farouk</div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Bibliothécaire</div>
            </div>
          </div>
          <button
            className="btn btn-sm p-1 border-0"
            style={{ color: '#94a3b8' }}
            title="Déconnexion"
          >
            <i className="bi bi-box-arrow-right fs-5"></i>
          </button>
        </div>

        <nav className="d-flex flex-column gap-2">
          <button
            className={`sidebar-link text-start w-100 ${activePage === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActivePage('dashboard')}
          >
            <i className="bi bi-house-door"></i>
            Tableau de Bord
          </button>
          <button
            className={`sidebar-link text-start w-100 ${activePage === 'livres' ? 'active' : ''}`}
            onClick={() => setActivePage('livres')}
          >
            <i className="bi bi-journal-bookmark"></i>
            Gestion des Livres
          </button>
          <button
            className={`sidebar-link text-start w-100 ${activePage === 'parametres' ? 'active' : ''}`}
            onClick={() => setActivePage('parametres')}
          >
            <i className="bi bi-gear"></i>
            Paramètres
          </button>
        </nav>
      </aside>

      {/* === CONTENU PRINCIPAL === */}
      <main className="main-content flex-grow-1 p-4">
        {/* Topbar épurée */}
        <header className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4 pb-3 border-bottom">
          <div>
            <h1 className="h4 fw-bold mb-0 text-dark">{pageTitles[activePage].title}</h1>
            <small className="text-muted">{pageTitles[activePage].subtitle}</small>
          </div>

          <div className="d-flex align-items-center gap-3">
            {(activePage === 'dashboard' || activePage === 'livres') && (
              <button className="btn btn-indigo rounded-3 px-3 py-2 fw-medium shadow-sm" onClick={openAddModal}>
                <i className="bi bi-plus-circle me-2"></i>
                Ajouter un livre
              </button>
            )}
          </div>
        </header>

        {/* Notifications */}
        {success && (
          <div className="alert alert-success d-flex align-items-center shadow-sm rounded-3 border-0 mb-4 page-animate" role="alert">
            <i className="bi bi-check-circle-fill me-2"></i>
            <div>{success}</div>
          </div>
        )}
        {error && (
          <div className="alert alert-danger d-flex align-items-center shadow-sm rounded-3 border-0 mb-4 page-animate" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2"></i>
            <div>{error}</div>
          </div>
        )}

        {/* ========== PAGE : TABLEAU DE BORD ========== */}
        {activePage === 'dashboard' && (
          <div className="page-animate">
            {/* 4 Cartes KPI */}
            <section className="row g-3 mb-4">
              <div className="col-sm-6 col-xl-3">
                <div className="card stat-card border-0 shadow-sm rounded-4 h-100 border-start border-4 border-primary">
                  <div className="card-body p-3 d-flex justify-content-between align-items-center">
                    <div>
                      <div className="text-muted small fw-medium mb-1">Total Livres Uniques</div>
                      <div className="fs-2 fw-bold text-primary">{totalLivres}</div>
                      <small className="text-muted">Prix moyen : {prixMoyen.toFixed(0)} {settings.devise}</small>
                    </div>
                    <div className="bg-primary bg-opacity-10 text-primary rounded-4 p-3">
                      <i className="bi bi-journal-bookmark fs-4"></i>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-sm-6 col-xl-3">
                <div className="card stat-card border-0 shadow-sm rounded-4 h-100 border-start border-4 border-info">
                  <div className="card-body p-3 d-flex justify-content-between align-items-center">
                    <div>
                      <div className="text-muted small fw-medium mb-1">Exemplaires en Stock</div>
                      <div className="fs-2 fw-bold text-info">{totalExemplaires}</div>
                      <small className="text-muted">Prêts max : {settings.maxLivresParLecteur}/lecteur</small>
                    </div>
                    <div className="bg-info bg-opacity-10 text-info rounded-4 p-3">
                      <i className="bi bi-box-seam fs-4"></i>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-sm-6 col-xl-3">
                <div className="card stat-card border-0 shadow-sm rounded-4 h-100 border-start border-4 border-success">
                  <div className="card-body p-3 d-flex justify-content-between align-items-center">
                    <div>
                      <div className="text-muted small fw-medium mb-1">Valeur du Stock</div>
                      <div className="fs-4 fw-bold text-success">
                        {valeurStock.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {settings.devise}
                      </div>
                      <small className="text-success fw-medium">Catalogue valorisé</small>
                    </div>
                    <div className="bg-success bg-opacity-10 text-success rounded-4 p-3">
                      <i className="bi bi-cash-stack fs-4"></i>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-sm-6 col-xl-3">
                <div className="card stat-card border-0 shadow-sm rounded-4 h-100 border-start border-4 border-warning">
                  <div className="card-body p-3 d-flex justify-content-between align-items-center">
                    <div>
                      <div className="text-muted small fw-medium mb-1">Alertes Stock Faible</div>
                      <div className="fs-2 fw-bold text-warning">{stockFaible}</div>
                      <small className="text-muted">Seuil : &lt; {seuil} exemplaires</small>
                    </div>
                    <div className="bg-warning bg-opacity-10 text-warning rounded-4 p-3">
                      <i className="bi bi-exclamation-triangle fs-4"></i>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Ligne 2 : Répartition des quantités + Donut État du stock */}
            <section className="row g-4 mb-4">
              <div className="col-lg-8">
                <div className="card border-0 shadow-sm rounded-4 h-100">
                  <div className="card-body p-4">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <h2 className="h5 fw-bold mb-0">
                        <i className="bi bi-bar-chart-fill text-primary me-2"></i>
                        Quantités en stock par livre
                      </h2>
                      <button
                        className="btn btn-sm btn-outline-primary rounded-pill px-3"
                        onClick={() => setActivePage('livres')}
                      >
                        Voir tout le catalogue →
                      </button>
                    </div>

                    {livres.length === 0 ? (
                      <div className="text-muted text-center py-4">Aucune donnée à afficher.</div>
                    ) : (
                      <div className="d-flex flex-column gap-3">
                        {livres.map((livre) => {
                          const percent = Math.round((Number(livre.quantite) / maxQuantite) * 100);
                          const colorClass =
                            livre.quantite < seuil ? 'bg-warning' : livre.quantite < 15 ? 'bg-info' : 'bg-success';
                          return (
                            <div key={livre.id}>
                              <div className="d-flex justify-content-between small mb-1">
                                <span className="fw-semibold text-dark">{livre.titre}</span>
                                <span className="text-muted">{livre.quantite} exemplaires</span>
                              </div>
                              <div className="progress rounded-pill" style={{ height: '14px' }}>
                                <div
                                  className={`progress-bar progress-bar-striped progress-bar-animated ${colorClass} rounded-pill`}
                                  style={{ width: `${percent}%` }}
                                ></div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="card border-0 shadow-sm rounded-4 h-100">
                  <div className="card-body p-4 d-flex flex-column align-items-center justify-content-center text-center">
                    <h2 className="h5 fw-bold mb-4 align-self-start">
                      <i className="bi bi-pie-chart-fill text-success me-2"></i>
                      Taux de disponibilité
                    </h2>
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center mb-4 shadow-sm"
                      style={{
                        width: '150px',
                        height: '150px',
                        background: `conic-gradient(#10b981 0% ${pctDispo}%, #f59e0b ${pctDispo}% 100%)`,
                      }}
                    >
                      <div
                        className="rounded-circle bg-white d-flex flex-column align-items-center justify-content-center"
                        style={{ width: '112px', height: '112px' }}
                      >
                        <span className="fs-3 fw-bold text-dark">{pctDispo}%</span>
                        <span className="small text-muted">En stock</span>
                      </div>
                    </div>
                    <div className="d-flex justify-content-center gap-4 small w-100">
                      <div>
                        <span className="badge bg-success rounded-circle p-1 me-1"> </span>
                        Disponibles : <strong>{livresDisponibles}</strong>
                      </div>
                      <div>
                        <span className="badge bg-warning rounded-circle p-1 me-1"> </span>
                        Stock faible : <strong>{stockFaible}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Ligne 3 : Valeur financière + Alertes stock faible */}
            <section className="row g-4">
              <div className="col-lg-7">
                <div className="card border-0 shadow-sm rounded-4 h-100">
                  <div className="card-body p-4">
                    <h2 className="h5 fw-bold mb-4">
                      <i className="bi bi-graph-up-arrow me-2" style={{ color: '#2563eb' }}></i>
                      Top livres par valeur de stock ({settings.devise})
                    </h2>
                    {topLivresValeur.length === 0 ? (
                      <div className="text-muted text-center py-3">Aucun livre enregistré.</div>
                    ) : (
                      <div className="d-flex flex-column gap-3">
                        {topLivresValeur.map((livre) => {
                          const valeur = Number(livre.prix) * Number(livre.quantite);
                          const pct = Math.round((valeur / maxValeur) * 100);
                          return (
                            <div key={livre.id}>
                              <div className="d-flex justify-content-between small mb-1">
                                <span className="fw-semibold text-dark">{livre.titre}</span>
                                <span className="fw-bold text-primary">
                                  {valeur.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} {settings.devise}
                                </span>
                              </div>
                              <div className="progress rounded-pill bg-light" style={{ height: '10px' }}>
                                <div
                                  className="progress-bar bg-primary rounded-pill"
                                  style={{ width: `${pct}%`, transition: 'width 0.6s ease' }}
                                ></div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-lg-5">
                <div className="card border-0 shadow-sm rounded-4 h-100">
                  <div className="card-body p-4">
                    <h2 className="h5 fw-bold mb-3">
                      <i className="bi bi-bell-fill text-warning me-2"></i>
                      Alertes de réapprovisionnement
                    </h2>
                    {!settings.notificationsActives ? (
                      <div className="p-4 rounded-4 bg-light text-muted text-center small">
                        Les alertes de stock sont désactivées dans les paramètres.
                      </div>
                    ) : stockFaibleLivres.length === 0 ? (
                      <div className="p-4 rounded-4 bg-success bg-opacity-10 text-success text-center">
                        <i className="bi bi-check-circle fs-2 d-block mb-2"></i>
                        Tous les livres sont au-dessus du seuil ({seuil} ex.).
                      </div>
                    ) : (
                      <div className="d-flex flex-column gap-2">
                        {stockFaibleLivres.map((livre) => (
                          <div
                            key={livre.id}
                            className="p-3 rounded-3 bg-warning bg-opacity-10 d-flex justify-content-between align-items-center"
                          >
                            <div>
                              <div className="fw-semibold text-dark small">{livre.titre}</div>
                              <div className="text-muted" style={{ fontSize: '0.75rem' }}>{livre.auteur}</div>
                            </div>
                            <span className="badge bg-warning text-dark rounded-pill">{livre.quantite} restant(s)</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ========== PAGE : GESTION DES LIVRES ========== */}
        {activePage === 'livres' && (
          <section className="card border-0 shadow-sm rounded-4 page-animate">
            <div className="card-body p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <h2 className="h5 fw-bold mb-0">Liste complète des livres ({filteredLivres.length})</h2>
                <div className="input-group bg-light rounded-pill border px-2" style={{ maxWidth: '320px' }}>
                  <span className="input-group-text bg-transparent border-0 pe-1">
                    <i className="bi bi-search text-muted"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control border-0 bg-transparent shadow-none"
                    placeholder="Rechercher par titre, auteur..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              {loading ? (
                <div className="text-center py-5 text-muted">
                  <div className="spinner-border text-primary mb-2" role="status"></div>
                  <div>Chargement des livres...</div>
                </div>
              ) : filteredLivres.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-inbox fs-1 d-block mb-2"></i>
                  Aucun livre trouvé.
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                      <tr className="text-muted small text-uppercase">
                        <th>ID</th>
                        <th>Titre</th>
                        <th>Auteur</th>
                        <th>Prix</th>
                        <th>Quantité</th>
                        <th>Statut</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLivres.map((livre) => (
                        <tr key={livre.id}>
                          <td className="text-muted">{livre.id}</td>
                          <td className="fw-semibold text-dark">{livre.titre}</td>
                          <td className="text-secondary">{livre.auteur}</td>
                          <td className="fw-medium text-nowrap">
                            {Number(livre.prix).toFixed(2)} {settings.devise}
                          </td>
                          <td className="fw-semibold">{livre.quantite}</td>
                          <td>
                            {livre.quantite < seuil ? (
                              <span className="badge rounded-pill bg-warning-subtle text-warning-emphasis px-3 py-2">
                                Stock faible
                              </span>
                            ) : (
                              <span className="badge rounded-pill bg-success-subtle text-success-emphasis px-3 py-2">
                                En stock
                              </span>
                            )}
                          </td>
                          <td className="text-end text-nowrap">
                            <button
                              className="btn btn-sm btn-outline-primary me-2 rounded-3"
                              onClick={() => openEditModal(livre)}
                            >
                              <i className="bi bi-pencil-square me-1"></i>
                              Modifier
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger rounded-3"
                              onClick={() => handleDelete(livre.id)}
                            >
                              <i className="bi bi-trash me-1"></i>
                              Supprimer
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ========== PAGE : PARAMÈTRES BIBLIOTHÈQUE ========== */}
        {activePage === 'parametres' && (
          <form onSubmit={handleSaveSettings} className="page-animate d-flex flex-column gap-4">
            {/* Ligne 1 : Identité de la bibliothèque */}
            <section className="card border-0 shadow-sm rounded-4">
              <div className="card-body p-4">
                <h2 className="h6 fw-bold text-primary mb-1">
                  <i className="bi bi-building me-2"></i>
                  1. Identité & Contact de la bibliothèque
                </h2>
                <p className="text-muted small mb-3">
                  Définissez les informations principales affichées aux lecteurs et sur les documents.
                </p>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Nom de la bibliothèque</label>
                    <input
                      type="text"
                      className="form-control bg-light"
                      value={settings.nomBibliotheque}
                      onChange={(e) => setSettings({ ...settings, nomBibliotheque: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Horaires d'ouverture</label>
                    <input
                      type="text"
                      className="form-control bg-light"
                      value={settings.horairesOuverture}
                      onChange={(e) => setSettings({ ...settings, horairesOuverture: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">E-mail de contact</label>
                    <input
                      type="email"
                      className="form-control bg-light"
                      value={settings.emailContact}
                      onChange={(e) => setSettings({ ...settings, emailContact: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Téléphone</label>
                    <input
                      type="text"
                      className="form-control bg-light"
                      value={settings.telephone}
                      onChange={(e) => setSettings({ ...settings, telephone: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Ligne 2 : Gestion du catalogue et du stock */}
            <section className="card border-0 shadow-sm rounded-4">
              <div className="card-body p-4">
                <h2 className="h6 fw-bold text-success mb-1">
                  <i className="bi bi-boxes me-2"></i>
                  2. Gestion du catalogue & du stock
                </h2>
                <p className="text-muted small mb-3">
                  Ces seuils déterminent l'affichage des badges et des alertes de réapprovisionnement.
                </p>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Seuil d'alerte de stock faible (exemplaires)</label>
                    <input
                      type="number"
                      min="1"
                      className="form-control bg-light"
                      value={settings.seuilStockFaible}
                      onChange={(e) => setSettings({ ...settings, seuilStockFaible: Number(e.target.value) })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Devise utilisée pour les prix</label>
                    <select
                      className="form-select bg-light"
                      value={settings.devise}
                      onChange={(e) => setSettings({ ...settings, devise: e.target.value })}
                    >
                      <option value="DH">DH (Dirham marocain)</option>
                      <option value="EUR">EUR (Euro)</option>
                      <option value="USD">USD (Dollar)</option>
                    </select>
                  </div>
                </div>
              </div>
            </section>

            {/* Ligne 3 : Règles d'emprunt et pénalités */}
            <section className="card border-0 shadow-sm rounded-4">
              <div className="card-body p-4">
                <h2 className="h6 fw-bold text-warning-emphasis mb-1">
                  <i className="bi bi-clock-history me-2"></i>
                  3. Règles d'emprunt, prolongations & retards
                </h2>
                <p className="text-muted small mb-3">
                  Fixez les limites applicables à chaque lecteur inscrit à la bibliothèque.
                </p>

                <div className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small">Durée maximale d'emprunt (jours)</label>
                    <input
                      type="number"
                      min="1"
                      className="form-control bg-light"
                      value={settings.dureeEmpruntJours}
                      onChange={(e) => setSettings({ ...settings, dureeEmpruntJours: Number(e.target.value) })}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small">Livres maximum par lecteur</label>
                    <input
                      type="number"
                      min="1"
                      className="form-control bg-light"
                      value={settings.maxLivresParLecteur}
                      onChange={(e) => setSettings({ ...settings, maxLivresParLecteur: Number(e.target.value) })}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small">Prolongations autorisées</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control bg-light"
                      value={settings.maxProlongations}
                      onChange={(e) => setSettings({ ...settings, maxProlongations: Number(e.target.value) })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Pénalité de retard ({settings.devise} / jour)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control bg-light"
                      value={settings.penaliteParJour}
                      onChange={(e) => setSettings({ ...settings, penaliteParJour: Number(e.target.value) })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Délai de tolérance avant pénalité (jours)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control bg-light"
                      value={settings.delaiGraceJours}
                      onChange={(e) => setSettings({ ...settings, delaiGraceJours: Number(e.target.value) })}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Ligne 4 : Options & alertes */}
            <section className="card border-0 shadow-sm rounded-4">
              <div className="card-body p-4">
                <h2 className="h6 fw-bold text-info-emphasis mb-1">
                  <i className="bi bi-sliders me-2"></i>
                  4. Alertes & préférences de gestion
                </h2>
                <p className="text-muted small mb-3">
                  Activez ou désactivez les fonctionnalités de suivi de votre établissement.
                </p>

                <div className="d-flex flex-column gap-3">
                  <div className="form-check form-switch">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="notifSwitch"
                      checked={settings.notificationsActives}
                      onChange={(e) => setSettings({ ...settings, notificationsActives: e.target.checked })}
                    />
                    <label className="form-check-label small fw-medium" htmlFor="notifSwitch">
                      Afficher les alertes de réapprovisionnement lorsque le stock passe sous le seuil
                    </label>
                  </div>

                  <div className="form-check form-switch">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="reservationSwitch"
                      checked={settings.autoriserReservations}
                      onChange={(e) => setSettings({ ...settings, autoriserReservations: e.target.checked })}
                    />
                    <label className="form-check-label small fw-medium" htmlFor="reservationSwitch">
                      Autoriser les réservations à l'avance sur les ouvrages empruntés
                    </label>
                  </div>

                  <div className="form-check form-switch">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="rappelSwitch"
                      checked={settings.rappelsAvantEcheance}
                      onChange={(e) => setSettings({ ...settings, rappelsAvantEcheance: e.target.checked })}
                    />
                    <label className="form-check-label small fw-medium" htmlFor="rappelSwitch">
                      Activer les rappels automatiques avant la date limite de retour
                    </label>
                  </div>
                </div>
              </div>
            </section>

            <div className="d-flex justify-content-end">
              <button type="submit" className="btn btn-indigo rounded-3 px-4 py-2 fw-medium shadow-sm">
                <i className="bi bi-save me-2"></i>
                Enregistrer tous les paramètres
              </button>
            </div>
          </form>
        )}
      </main>

      {/* === MODALE AJOUTER / MODIFIER UN LIVRE === */}
      {showModal && (
        <div className="modal d-block modal-backdrop-custom" tabIndex={-1} role="dialog">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-bottom-0 pb-0 pt-4 px-4">
                <h5 className="modal-title fw-bold">
                  {editingId !== null ? `Modifier le livre #${editingId}` : 'Ajouter un nouveau livre'}
                </h5>
                <button type="button" className="btn-close" onClick={closeModal}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Titre du livre</label>
                    <input
                      type="text"
                      className="form-control bg-light border-0 py-2"
                      placeholder="Ex: L'Étranger"
                      value={form.titre}
                      onChange={(e) => setForm({ ...form, titre: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Auteur</label>
                    <input
                      type="text"
                      className="form-control bg-light border-0 py-2"
                      placeholder="Ex: Albert Camus"
                      value={form.auteur}
                      onChange={(e) => setForm({ ...form, auteur: e.target.value })}
                      required
                    />
                  </div>
                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Prix ({settings.devise})</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        className="form-control bg-light border-0 py-2"
                        value={form.prix}
                        onChange={(e) => setForm({ ...form, prix: Number(e.target.value) })}
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Quantité</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control bg-light border-0 py-2"
                        value={form.quantite}
                        onChange={(e) => setForm({ ...form, quantite: Number(e.target.value) })}
                        required
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-top-0 pt-0 pb-4 px-4">
                  <button type="button" className="btn btn-outline-secondary rounded-3" onClick={closeModal}>
                    Annuler
                  </button>
                  <button type="submit" className="btn btn-indigo rounded-3 px-4">
                    <i className={`bi ${editingId !== null ? 'bi-save' : 'bi-plus-circle'} me-2`}></i>
                    {editingId !== null ? 'Mettre à jour' : 'Enregistrer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
