
'use client'
import { useState, useEffect } from 'react'
import styles from '../styles/minimalist.module.css'

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    eventType: '',
    date: '',
    location: '',
    message: ''
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState('')
  const [isError, setIsError] = useState(false)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitMessage('')
    setIsError(false)

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))

      // In a real application, you would send formData to your backend here
      // const response = await fetch('/api/contact', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify(formData),
      // });

      // if (!response.ok) {
      //   throw new Error('Failed to send message');
      // }

      setSubmitMessage('¡Mensaje enviado exitosamente! Nos pondremos en contacto pronto.')
      setFormData({
        name: '',
        email: '',
        eventType: '',
        date: '',
        location: '',
        message: ''
      })
    } catch (error) {
      console.error('Error submitting form:', error)
      setSubmitMessage('Hubo un error al enviar tu mensaje. Por favor, inténtalo de nuevo.')
      setIsError(true)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.formCard}>
        <div className={styles.form}>
          <h2 className={styles.title}>Contáctame</h2>

          <form onSubmit={handleSubmit} className={styles.formInner}>
            <div className={styles.formGrid}>
              {/* Datos personales agrupados */}
              <div className={styles.formField}>
                <label htmlFor="name" className={styles.label}>
                  NOMBRE COMPLETO *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={styles.input}
                  required
                  placeholder="Tu nombre completo"
                />
              </div>

              <div className={styles.formField}>
                <label htmlFor="email" className={styles.label}>
                  CORREO ELECTRÓNICO *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={styles.input}
                  required
                  placeholder="tu@email.com"
                />
              </div>

              {/* Datos del evento agrupados y reordenados */}
              <div className={styles.formField}>
                <label htmlFor="eventType" className={styles.label}>
                  TIPO DE EVENTO
                </label>
                <select
                  id="eventType"
                  name="eventType"
                  value={formData.eventType}
                  onChange={handleInputChange}
                  className={styles.select}
                >
                  <option value="">Selecciona un tipo</option>
                  <option value="boda">Boda</option>
                  <option value="cumpleanos">Cumpleaños</option>
                  <option value="corporativo">Evento Corporativo</option>
                  <option value="fiesta">Fiesta Privada</option>
                  <option value="club">Club/Night</option>
                  <option value="otro">Otro</option>
                </select>
              </div>

              <div className={styles.formField}>
                <label htmlFor="date" className={styles.label}>
                  FECHA DEL EVENTO
                </label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  className={styles.input}
                />
              </div>

              <div className={`${styles.formField} ${styles.colSpan2}`}>
                <label htmlFor="location" className={styles.label}>
                  UBICACIÓN
                </label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  className={styles.input}
                  placeholder="Ciudad, lugar del evento"
                />
              </div>

              {/* Mensaje al final con más espacio */}
              <div className={`${styles.formField} ${styles.colSpan2}`}>
                <label htmlFor="message" className={styles.label}>
                  MENSAJE DETALLADO *
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  className={styles.textarea}
                  rows="3"
                  required
                  placeholder="Cuéntanos sobre tu evento, estilo musical preferido, duración, etc."
                />
              </div>
            </div>

            <div className={styles.formActions}>
              <button
                type="submit"
                disabled={isSubmitting}
                className={styles.submitButton}
              >
                {isSubmitting ? 'Enviando...' : 'Enviar Mensaje'}
              </button>
            </div>

            {submitMessage && (
              <div className={`${styles.submitMessage} ${isError ? styles.errorMessage : styles.successMessage}`}>
                {submitMessage}
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}


