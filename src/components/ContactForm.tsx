import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

const FORMSPREE_ID = import.meta.env.VITE_FORMSPREE_ID as string | undefined;
const FALLBACK_EMAIL = 'ringleteinteractivo@gmail.com';

type SubmitStatus = 'idle' | 'sending' | 'success' | 'error';

const ContactForm = () => {
  const { t } = useTranslation();
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!FORMSPREE_ID) {
      const subject = encodeURIComponent('Contact from Ringlete Interactivo');
      const body = encodeURIComponent(
        `Name: ${formState.name}\nEmail: ${formState.email}\n\nMessage:\n${formState.message}`
      );
      window.location.href = `mailto:${FALLBACK_EMAIL}?subject=${subject}&body=${body}`;
      return;
    }
    setStatus('sending');
    setErrorMessage('');
    try {
      const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formState.name,
          email: formState.email,
          message: formState.message,
          _replyto: formState.email,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Request failed: ${res.status}`);
      }
      setStatus('success');
      setFormState({ name: '', email: '', message: '' });
    } catch (err) {
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : t('contactForm.error'));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormState(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const inputClasses =
    'w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-white/40 focus:ring-1 focus:ring-white/40 transition-colors backdrop-blur-sm rg-input';

  if (status === 'success') {
    return (
      <motion.div
        className="text-center py-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <p className="text-white font-outfit text-base">{t('contactForm.success')}</p>
      </motion.div>
    );
  }

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="space-y-4 rg-form"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="rg-field">
        <label htmlFor="contact-name" className="block text-white/80 text-xs mb-1 font-outfit rg-label">
          {t('contactForm.name')}
        </label>
        <motion.input
          id="contact-name"
          type="text"
          name="name"
          placeholder={t('contactForm.namePlaceholder')}
          value={formState.name}
          onChange={handleChange}
          className={inputClasses}
          required
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        />
      </div>

      <div className="rg-field">
        <label htmlFor="contact-email" className="block text-white/80 text-xs mb-1 font-outfit rg-label">
          {t('contactForm.email')}
        </label>
        <motion.input
          id="contact-email"
          type="email"
          name="email"
          placeholder={t('contactForm.emailPlaceholder')}
          value={formState.email}
          onChange={handleChange}
          className={inputClasses}
          required
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        />
      </div>

      <div className="rg-field">
        <label htmlFor="contact-message" className="block text-white/80 text-xs mb-1 font-outfit rg-label">
          {t('contactForm.message')}
        </label>
        <motion.textarea
          id="contact-message"
          name="message"
          placeholder={t('contactForm.messagePlaceholder')}
          value={formState.message}
          onChange={handleChange}
          rows={3}
          className={`${inputClasses} resize-none`}
          required
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        />
      </div>

      {status === 'error' && errorMessage && (
        <p className="text-red-400 text-xs font-outfit rg-form-error">{errorMessage}</p>
      )}

      <motion.button
        type="submit"
        disabled={status === 'sending'}
        className="w-full bg-white text-black font-outfit font-medium py-3 px-6 rounded-lg hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed rg-submit"
        whileHover={status === 'sending' ? undefined : { scale: 1.02 }}
        whileTap={status === 'sending' ? undefined : { scale: 0.98 }}
      >
        {status === 'sending' ? t('contactForm.sending') : t('contactForm.submit')}
      </motion.button>
    </motion.form>
  );
};

export default ContactForm;
