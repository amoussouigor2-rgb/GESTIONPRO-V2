import { useState } from 'react';
import { supabase } from './supabase';

export default function App() {
  const [page, setPage] = useState('accueil');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [responsable, setResponsable] = useState('');
  const [entreprise, setEntreprise] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function inscription(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          responsable,
          company_name: entreprise
        }
      }
    });

    if (error) {
      setMessage(error.message);
      setLoading(false);
      return;
    }

    if (data.session) {
      const { error: orgError } = await supabase.rpc(
        'create_organization_with_owner',
        { p_name: entreprise }
      );

      setMessage(
        orgError
          ? 'Compte créé, mais la création de l’entreprise a échoué : ' + orgError.message
          : 'Votre compte et votre entreprise ont été créés avec succès !'
      );
    } else {
      setMessage(
        'Compte créé. Consultez votre boîte e-mail pour confirmer votre adresse, puis connectez-vous.'
      );
    }

    setLoading(false);
  }

  async function connexion(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      setMessage(error.message);
      setLoading(false);
      return;
    }

    const { data: memberships, error: membershipError } = await supabase
      .from('memberships')
      .select('org_id')
      .eq('user_id', data.user.id)
      .limit(1);

    if (membershipError) {
      setMessage('Connexion réussie, mais impossible de vérifier votre entreprise.');
    } else if (!memberships || memberships.length === 0) {
      const companyName = data.user.user_metadata?.company_name;

      if (companyName) {
        const { error: orgError } = await supabase.rpc(
          'create_organization_with_owner',
          { p_name: companyName }
        );

        setMessage(
          orgError
            ? 'Connecté, mais création de l’entreprise impossible : ' + orgError.message
            : 'Connexion réussie ! Votre entreprise est créée.'
        );
      } else {
        setMessage('Connexion réussie. Votre compte doit être associé à une entreprise.');
      }
    } else {
      setMessage('Connexion réussie ! Bienvenue sur GESTIONPRO.');
    }

    setLoading(false);
  }

  return (
    <div className="app">
      <header className="header">
        <div className="logo">GESTION<span>PRO</span></div>
        <p>Votre activité sous contrôle.</p>
      </header>

      <main>
        {page === 'accueil' && (
          <section className="welcome">
            <h1>Bienvenue sur GESTIONPRO</h1>
            <p>La gestion intelligente de votre entreprise.</p>

            <button onClick={() => {
              setMessage('');
              setPage('connexion');
            }}>
              Se connecter
            </button>

            <button className="secondary" onClick={() => {
              setMessage('');
              setPage('inscription');
            }}>
              Créer mon entreprise
            </button>
          </section>
        )}

        {page === 'connexion' && (
          <section className="form">
            <h2>Connexion</h2>
            <form onSubmit={connexion}>
              <input
                type="email"
                placeholder="Adresse e-mail"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />

              <input
                type="password"
                placeholder="Mot de passe"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />

              <button disabled={loading}>
                {loading ? 'Connexion...' : 'Se connecter'}
              </button>
            </form>

            {message && <p>{message}</p>}

            <p onClick={() => {
              setMessage('');
              setPage('accueil');
            }}>
              Retour à l'accueil
            </p>
          </section>
        )}

        {page === 'inscription' && (
          <section className="form">
            <h2>Créer mon entreprise</h2>
            <form onSubmit={inscription}>
              <input
                placeholder="Nom du responsable"
                value={responsable}
                onChange={e => setResponsable(e.target.value)}
                required
              />

              <input
                placeholder="Nom de l'entreprise"
                value={entreprise}
                onChange={e => setEntreprise(e.target.value)}
                required
              />

              <input
                type="email"
                placeholder="Adresse e-mail"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />

              <input
                type="password"
                placeholder="Mot de passe (minimum 6 caractères)"
                value={password}
                onChange={e => setPassword(e.target.value)}
                minLength={6}
                required
              />

              <button disabled={loading}>
                {loading ? 'Création...' : 'Créer mon compte'}
              </button>
            </form>

            {message && <p>{message}</p>}

            <p onClick={() => {
              setMessage('');
              setPage('accueil');
            }}>
              Retour à l'accueil
            </p>
          </section>
        )}
      </main>

      <footer>GESTIONPRO © 2026</footer>
    </div>
  );
          }
