
import { useState } from 'react';
import { supabase } from '../lib/supabase';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (cargando) return;

    setCargando(true);

    // 1. Verificar credenciales
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      alert('Error al iniciar sesión: ' + error.message);
      setCargando(false);
      return;
    }

    // 2. Comprobar autorización administrativa

    const { data: autorizacion, error: errorAutorizacion } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', data.user.id)
    .maybeSingle();

    console.log('Usuario autenticado:', data.user.id);
    console.log('Resultado autorización:', autorizacion);
    console.log('Error autorización:', errorAutorizacion);

    // 3. Denegar acceso si no está autorizado
    if (errorAutorizacion || !autorizacion) {
      await supabase.auth.signOut();

      alert(
        errorAutorizacion
          ? 'No se pudo verificar tu autorización. Inténtalo nuevamente.'
          : 'Tu cuenta no está autorizada para administrar la farmacia.'
      );

      setCargando(false);
      return;
    }

    // 4. Acceso autorizado
    window.location.href = '/admin';
  };

  return (
    <main className="login-page">
      <h1>Acceso administrativo</h1>

      <form onSubmit={handleLogin}>
        <label>Correo electrónico</label>

        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Contraseña</label>

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" disabled={cargando}>
          {cargando ? 'Verificando...' : 'Iniciar sesión'}
        </button>
      </form>
    </main>
  );
};
