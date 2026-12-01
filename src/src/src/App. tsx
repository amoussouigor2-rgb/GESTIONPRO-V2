import { useState, type FormEvent } from 'react';
import { supabase } from './supabase';

export default function App() {
  const [page, setPage] = useState('accueil');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [responsable, setResponsable] = useState('');
  const [entreprise, setEntreprise] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function inscription(e: FormEvent) {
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
          ? 'Compte créé, mais création de l’entreprise impossible : ' + orgError.message
          : 'Votre compte et votre entreprise ont été créés avec succès !'
      );
    } else {
      setMessage(
        'Compte créé. Consultez votre e-mail pour confirmer votre adresse.'
      );
    }

    setLoading(false);
  }

  async function connexion(e: FormEvent) {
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

    if (membershipError)
