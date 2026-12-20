
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [modo, setModo] = useState('login');
  const [nuevaPassword, setNuevaPassword] = useState('');

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setModo('nueva-password');
      }
    });

    return () => data.subscription.unsubscribe();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (cargando) return;

    setCargando(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      alert('Error al iniciar sesión: ' + error.message);
      setCargando(false);
      return;
    }

    const { data: autorizacion, error: errorAutorizacion } =
      await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', data.user.id)
        .maybeSingle();

    if (errorAutorizacion || !autorizacion) {
      await supabase.auth.signOut();

      alert(
        errorAutorizacion
          ? 'No se pudo verificar tu autorización.'
          : 'Tu cuenta no está autorizada para administrar la farmacia.'
      );

      setCargando(false);
      return;
    }

    window.location.href = '/admin';
  };

  const recuperarPassword = async (e) => {
    e.preventDefault();
    setCargando(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`
    });

    setCargando(false);

    if (error) {
      alert('No se pudo enviar el correo: ' + error.message);
      return;
    }

    alert('Si el correo está registrado, recibirás un enlace para recuperar tu contraseña.');
    setModo('login');
  };

  const cambiarPassword = async (e) => {
    e.preventDefault();
    setCargando(true);

    if (nuevaPassword.length < 8) {
      alert('La contraseña debe tener al menos 8 caracteres.');
      setCargando(false);
      return;
    }

    const { error } = await supabase.auth.updateUser({
      password: nuevaPassword
    });

    setCargando(false);

    if (error) {
      alert('No se pudo cambiar la contraseña: ' + error.message);
      return;
    }

    alert('¡Contraseña actualizada correctamente!');
    await supabase.auth.signOut();
    setPassword('');
    setNuevaPassword('');
    setModo('login');
  };

  return (
    <main className="login-page">
      <h1>Acceso administrativo</h1>

      {modo === 'login' && (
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

          <button
            type="button"
            className="forgot-password"
            onClick={() => setModo('recuperar')}
          >
            ¿Olvidaste tu contraseña?
          </button>
        </form>
      )}

      {modo === 'recuperar' && (
        <form onSubmit={recuperarPassword}>
          <h2>Recuperar contraseña</h2>
          <p>Introduce tu correo electrónico para recibir el enlace de recuperación.</p>

          <label>Correo electrónico</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button type="submit" disabled={cargando}>
            {cargando ? 'Enviando...' : 'Enviar enlace'}
          </button>

          <button type="button" onClick={() => setModo('login')}>
            Volver al inicio de sesión
          </button>
        </form>
      )}

      {modo === 'nueva-password' && (
        <form onSubmit={cambiarPassword}>
          <h2>Nueva contraseña</h2>

          <label>Contraseña nueva</label>
          <input
            type="password"
            value={nuevaPassword}
            onChange={(e) => setNuevaPassword(e.target.value)}
            minLength={8}
            required
          />

          <button type="submit" disabled={cargando}>
            {cargando ? 'Actualizando...' : 'Guardar contraseña'}
          </button>
        </form>
      )}
    </main>
  );
};
