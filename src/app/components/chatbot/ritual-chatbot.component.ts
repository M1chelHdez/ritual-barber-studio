import { Component } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';

interface ChatMessage {
  id: number;
  author: 'assistant' | 'user';
  text: string;
  time: string;
  actionUrl?: string;
  actionLabel?: string;
}

interface BarberService {
  name: string;
  price: number;
  duration: string;
  description: string;
  aliases: string[];
}

type ConversationState = 'idle' | 'choosing-service' | 'service-selected' | 'awaiting-booking';

@Component({
  selector: 'app-ritual-chatbot',
  standalone: true,
  imports: [NgFor, NgIf],
  templateUrl: './ritual-chatbot.component.html',
  styleUrl: './ritual-chatbot.component.scss'
})
export class RitualChatbotComponent {
  readonly assistantName = 'RITUAL Assistant';

  // Configura aquí el número autorizado en formato internacional, solo dígitos.
  // Ejemplo México: 52 + número de 10 dígitos. Déjalo vacío para usar WhatsApp sin destinatario.
  readonly whatsappNumber = '';

  // Enlace general de contacto usado en el pie del chatbot.
  get whatsappUrl(): string {
    const message = 'Hola, RITUAL Barber Club. Me gustaría recibir información sobre sus servicios y agendar una cita.';
    return this.whatsappNumber
      ? `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;
  }

  isOpen = false;
  inputText = '';
  private nextId = 2;
  private state: ConversationState = 'idle';
  private selectedService?: BarberService;
  private lastIntent = '';

  messages: ChatMessage[] = [
    {
      id: 1,
      author: 'assistant',
      text: '¡Qué onda! 👋 Soy RITUAL Assistant. Puedo orientarte sobre cortes, barba, precios, horarios, productos y recomendaciones. ¿Qué te gustaría conocer?',
      time: this.now()
    }
  ];

  readonly quickReplies = ['Ver servicios', 'Consultar precios', 'Horarios', 'Recomiéndame un corte'];

  readonly services: BarberService[] = [
    {
      name: 'Corte clásico', price: 250, duration: '45 minutos aprox.',
      description: 'Limpio, atemporal y siempre una buena elección.',
      aliases: ['corte clasico', 'clasico', 'clasica', 'tradicional', 'corte tradicional', 'el clasico', 'el de siempre']
    },
    {
      name: 'Fade moderno', price: 280, duration: '45 minutos aprox.',
      description: 'Degradado preciso, actitud y acabado limpio.',
      aliases: ['fade moderno', 'fade', 'degradado', 'desvanecido', 'low fade', 'mid fade', 'high fade']
    },
    {
      name: 'Barba y perfilado', price: 180, duration: '30 minutos aprox.',
      description: 'Definición y cuidado para tu mejor versión.',
      aliases: ['barba y perfilado', 'perfilado', 'perfilado de barba', 'arreglo de barba', 'barba']
    },
    {
      name: 'Corte + barba', price: 400, duration: '75 minutos aprox.',
      description: 'La combinación completa, de principio a fin.',
      aliases: ['corte + barba', 'corte y barba', 'corte mas barba', 'corte con barba', 'combo corte barba', 'ambos servicios']
    }
  ];

  toggle(): void { this.isOpen = !this.isOpen; }

  send(text = this.inputText): void {
    const clean = text.trim();
    if (!clean) return;
    this.messages.push({ id: this.nextId++, author: 'user', text: clean, time: this.now() });
    this.inputText = '';
    const response = this.reply(clean);
    this.messages.push({
      id: this.nextId++, author: 'assistant', text: response.text, time: this.now(),
      actionUrl: response.actionUrl, actionLabel: response.actionLabel
    });
  }

  private reply(raw: string): { text: string; actionUrl?: string; actionLabel?: string } {
    const text = this.normalize(raw);
    const has = (...terms: string[]) => terms.some(term => text.includes(this.normalize(term)));

    // 1. Si hay una selección pendiente, interpretar primero respuestas breves y referencias.
    if (this.state === 'choosing-service') {
      const ordinal = this.serviceByOrdinal(text);
      const choice = this.findService(text) ?? ordinal;
      if (choice) return this.selectService(choice);
      if (has('ninguno', 'ninguna', 'no se', 'no se cual', 'ayudame a elegir')) {
        this.state = 'idle';
        return { text: '¡Claro! Si buscas algo limpio y versátil, el corte clásico es una buena opción; si prefieres un acabado más marcado, puedes considerar un fade. ¿Tu cabello es lacio, ondulado o rizado?' };
      }
    }

    // 2. Reservación tiene prioridad sobre palabras como "corte" o "barba".
    if (this.isBookingIntent(text)) {
      const serviceMentioned = this.findService(text);
      if (serviceMentioned) this.selectedService = serviceMentioned;
      this.state = 'awaiting-booking';
      return this.bookingResponse();
    }

    // 3. Selección específica, incluyendo respuestas cortas: "clásico", "el segundo", "ese".
    const specificService = this.findService(text);
    if (specificService && has('precio', 'cuanto cuesta', 'cuanto cobran', 'costo', 'cuanto sale')) {
      this.selectedService = specificService;
      this.state = 'service-selected';
      return { text: `${specificService.name}: $${specificService.price} MXN (precio de referencia). El tiempo aproximado es de ${specificService.duration}. ¿Te gustaría agendarlo?` };
    }
    if (specificService) return this.selectService(specificService);

    if (this.state === 'service-selected' && this.selectedService) {
      if (has('cuanto', 'precio', 'costo', 'cuesta', 'cobran', 'sale')) {
        return { text: `El ${this.selectedService.name.toLocaleLowerCase('es-MX')} tiene un precio de demostración de $${this.selectedService.price} MXN. ¿Te gustaría agendarlo o consultar otro servicio?` };
      }
      if (has('cuanto dura', 'duracion', 'tiempo', 'tarda')) {
        return { text: `El tiempo estimado para ${this.selectedService.name.toLocaleLowerCase('es-MX')} es de ${this.selectedService.duration}. ¿Quieres agendar una cita?` };
      }
      if (has('si', 'sí', 'ese', 'ese mismo', 'me interesa', 'lo quiero', 'adelante', 'va')) {
        return this.bookingResponse();
      }
    }

    // 4. Consultas generales: una sola respuesta de catálogo, sin repetirlo ante una selección.
    if (has('servicios', 'catalogo', 'catalogo completo', 'que ofrecen', 'que hacen', 'que cortes tienen', 'opciones')) {
      this.state = 'choosing-service';
      this.lastIntent = 'services';
      return { text: `¡Con gusto! Estos son nuestros servicios:\n${this.services.map((s, i) => `${i + 1}. ${s.name} — $${s.price} MXN · ${s.duration}`).join('\n')}\n\nPuedes escribir el nombre, por ejemplo “Fade moderno” o “clásico”, y te comparto sus detalles.` };
    }

    if (has('precio', 'precios', 'cuanto cuesta', 'cuanto cobran', 'costo', 'cuanto sale', 'tarifa')) {
      this.state = 'choosing-service';
      return { text: `Estos son los precios de referencia:\n${this.services.map(s => `• ${s.name}: $${s.price} MXN`).join('\n')}\n\n¿Cuál te interesa? Te puedo compartir sus detalles.` };
    }

    if (has('corte') && !has('servicio', 'servicios', 'precio', 'cuesta', 'barba')) {
      this.state = 'choosing-service';
      return { text: '¡Claro! Tenemos corte clásico y fade moderno. También puedes elegir corte + barba. ¿Cuál te gustaría conocer?' };
    }

    if (has('horario', 'horarios', 'abren', 'cierran', 'abierto', 'a que hora')) {
      this.lastIntent = 'hours';
      return { text: 'Nuestro horario de demostración es:\n• Lunes a viernes: 10:00 a 20:00\n• Sábado: 10:00 a 18:00\n• Domingo: cerrado.' };
    }

    if (has('recomienda', 'recomendacion', 'que corte me queda', 'me queda', 'tipo de cabello', 'estilo', 'rostro', 'cara')) {
      this.lastIntent = 'recommendation';
      return { text: '¡Vamos a encontrar un estilo para ti! ✂️ Un corte clásico es versátil y atemporal; un fade ofrece un degradado más definido. Si también quieres mantener tu barba, podemos combinar el corte con perfilado. ¿Tu cabello es lacio, ondulado o rizado y qué tan corto lo prefieres?' };
    }

    if (has('producto', 'productos', 'pomada', 'cera', 'shampoo', 'champu', 'gel', 'crema', 'aceite', 'comprar', 'venden')) {
      return { text: '¡Buena pregunta! Por ahora no tenemos un catálogo de productos comerciales configurado, así que no puedo confirmar existencias ni precios. Si buscas un producto específico, puedes consultarlo directamente por WhatsApp.' };
    }

    if (has('ubicacion', 'direccion', 'donde estan', 'como llegar', 'maps', 'mapa')) {
      return { text: 'La ubicación configurada para esta demostración es H3GV+CHX La Haciendita, Veracruz. Puedes abrir Google Maps desde la sección de contacto. Recuerda que es una dirección de prueba.' };
    }

    if (has('tatuaje', 'tatuajes', 'manicure', 'pedicure', 'unas', 'masaje', 'facial', 'tinte', 'coloracion')) {
      return { text: this.pick([
        '¡Gracias por preguntar! Por ahora no ofrecemos ese servicio. En RITUAL nos enfocamos en cortes, degradados y cuidado de barba. 💈',
        'Ese servicio no forma parte de nuestro catálogo actual. Lo nuestro es el arte de la barbería: cortes, fades y perfilados.',
        'De momento no contamos con ese servicio, pero con gusto te orientamos sobre nuestros cortes y servicios de barba.'
      ]) };
    }

    if (has('hola', 'buenos dias', 'buenas tardes', 'buenas noches', 'que onda', 'hey', 'saludos')) {
      return { text: this.pick([
        '¡Hola! 😎 Qué gusto tenerte por aquí. ¿Buscas información de algún corte, precio u horario?',
        '¡Hey! Bienvenido a RITUAL. 💈 Cuéntame, ¿en qué te puedo orientar?',
        '¡Qué gusto saludarte! Estoy listo para ayudarte con tu próximo estilo. ¿Qué necesitas saber?'
      ]) };
    }

    if (has('gracias', 'muchas gracias', 'perfecto', 'excelente', 'ok', 'vale')) {
      return { text: this.pick(['¡A ti! Cuando quieras, aquí estamos para ayudarte. 😎', '¡Con todo gusto! Que tengas excelente día.', '¡Gracias por escribir a RITUAL! Aquí andamos para ayudarte.']) };
    }

    // Respuesta breve relacionada con el tema pero no reconocida: pedir precisión sin reiniciar el flujo.
    if (this.state === 'service-selected' && this.selectedService) {
      return { text: `Seguimos con ${this.selectedService.name}. ¿Quieres conocer el precio, el tiempo aproximado o agendar tu cita?` };
    }
    return { text: this.pick([
      '¡Con gusto te ayudo! Puedo orientarte sobre cortes, barba, servicios, precios, horarios, productos y ubicación. ¿Qué te gustaría consultar?',
      'Para darte información correcta, cuéntame si tu duda es sobre algún corte, servicio, producto u horario de RITUAL.',
      'Mi especialidad es la barbería. 😎 ¿Buscas un corte, quieres conocer precios o te gustaría agendar una cita?'
    ]) };
  }

  private selectService(service: BarberService): { text: string } {
    this.selectedService = service;
    this.state = 'service-selected';
    return {
      text: `¡Buena elección! ✂️\n\n${service.name}\n${service.description}\n\nPrecio de referencia: $${service.price} MXN.\nTiempo aproximado: ${service.duration}.\n\n¿Te gustaría agendar este servicio o conocer otra opción?`
    };
  }

  private bookingResponse(): { text: string; actionUrl: string; actionLabel: string } {
    const serviceLine = this.selectedService ? `Servicio de interés: ${this.selectedService.name}.` : 'Me gustaría conocer la disponibilidad de sus servicios.';
    const message = `Hola, RITUAL Barber Club. ${serviceLine} ¿Me pueden ayudar a coordinar una fecha y horario para mi cita?`;
    const url = this.whatsappNumber
      ? `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;
    return {
      text: this.selectedService
        ? `¡Excelente! 😎 Te ayudamos a coordinar tu cita para ${this.selectedService.name}. Pulsa el botón para continuar por WhatsApp. La disponibilidad se confirma directamente con el equipo de RITUAL.`
        : '¡Claro! Para agendar, escríbenos por WhatsApp y el equipo de RITUAL te ayudará a elegir el servicio, día y horario. Pulsa el botón para continuar.',
      actionUrl: url,
      actionLabel: 'Agendar por WhatsApp'
    };
  }

  private isBookingIntent(text: string): boolean {
    const bookingTerms = ['cita', 'reservar', 'reservacion', 'agendar', 'disponibilidad', 'quiero ir', 'hacer una cita', 'apartar', 'whatsapp', 'contactar'];
    return bookingTerms.some(term => text.includes(this.normalize(term)));
  }

  private findService(text: string): BarberService | undefined {
    // Los combos se evalúan primero para que "corte y barba" no se reduzca a "barba".
    const ordered = [...this.services].sort((a, b) => b.aliases.reduce((n, x) => Math.max(n, x.length), 0) - a.aliases.reduce((n, x) => Math.max(n, x.length), 0));
    return ordered.find(service => service.aliases.some(alias => {
      const normalizedAlias = this.normalize(alias);
      return text === normalizedAlias || (` ${text} `).includes(` ${normalizedAlias} `);
    }));
  }

  private serviceByOrdinal(text: string): BarberService | undefined {
    const map: Record<string, number> = {
      'primero': 0, 'primera': 0, 'el primero': 0, 'la primera': 0, '1': 0, 'uno': 0,
      'segundo': 1, 'segunda': 1, 'el segundo': 1, 'la segunda': 1, '2': 1, 'dos': 1,
      'tercero': 2, 'tercera': 2, 'el tercero': 2, 'la tercera': 2, '3': 2, 'tres': 2,
      'cuarto': 3, 'cuarta': 3, 'el cuarto': 3, 'la cuarta': 3, '4': 3, 'cuatro': 3
    };
    const index = map[text];
    return index === undefined ? undefined : this.services[index];
  }

  private normalize(value: string): string {
    return value.toLocaleLowerCase('es-MX')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[¿?¡!.,;:]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private pick(options: string[]): string { return options[Math.floor(Math.random() * options.length)]; }
  private now(): string {
    return new Intl.DateTimeFormat('es-MX', { hour: '2-digit', minute: '2-digit' }).format(new Date());
  }
}
