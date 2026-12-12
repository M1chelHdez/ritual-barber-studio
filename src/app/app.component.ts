import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { RitualChatbotComponent } from './components/chatbot/ritual-chatbot.component';

interface ServiceItem {
  name: string;
  description: string;
  price: number;
  duration: string;
  image: string;
  tag?: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NgFor, NgIf, RitualChatbotComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit, OnDestroy {
  readonly googleMapsEmbedUrl: SafeResourceUrl;

  constructor(private readonly sanitizer: DomSanitizer) {
    // Crear la URL segura una sola vez evita que Angular interprete cada
    // ciclo de detección de cambios como un src nuevo y recargue el iframe.
    const url = `https://maps.google.com/maps?q=${encodeURIComponent(this.businessAddress)}&z=15&output=embed`;
    this.googleMapsEmbedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }
  menuOpen = false;
  activeHeroImage = 0;
  year = new Date().getFullYear();
  private heroCarouselTimer?: ReturnType<typeof setInterval>;

  readonly heroImages = [
    { src: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=1400&q=90', alt: 'Detalle de un degradado moderno', caption: '01 / ESTILO PROPIO' },
    { src: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=1400&q=90', alt: 'Herramientas profesionales de barbería', caption: '02 / ATENCIÓN AL DETALLE' },
    { src: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1400&q=90', alt: 'Ambiente de una barbería contemporánea', caption: '03 / VIVE EL RITUAL' },
    { src: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=1400&q=90', alt: 'Trabajo de corte masculino en barbería', caption: '04 / TU PROPIO ESTILO' }
  ];

  // TODO: sustituir por un número autorizado en formato internacional, sin + ni espacios.
  // No uses un número personal ni de terceros sin autorización.
  readonly whatsappNumber = '';
  // Dirección de prueba proporcionada para validar el enlace a Google Maps.
  // Sustituirla por la ubicación definitiva antes de publicar el sitio real.
  readonly businessAddress = 'H3GV+CHX La Haciendita, Veracruz';

  get googleMapsUrl(): string {
    return this.businessAddress
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(this.businessAddress)}`
      : '';
  }

  readonly whatsappMessage = 'Hola, RITUAL Barber Club. Me gustaría consultar disponibilidad para un corte.';

  readonly services: ServiceItem[] = [
    {
      name: 'Corte clásico',
      description: 'Limpio, atemporal y siempre una buena elección.',
      price: 250,
      duration: '45 min',
      image: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=900&q=85'
    },
    {
      name: 'Fade moderno',
      description: 'Degradado preciso, actitud y acabado limpio.',
      price: 280,
      duration: '45 min',
      image: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=900&q=85',
      tag: 'Popular'
    },
    {
      name: 'Barba y perfilado',
      description: 'Definición y cuidado para tu mejor versión.',
      price: 180,
      duration: '30 min',
      image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=900&q=85'
    },
    {
      name: 'Corte + barba',
      description: 'La combinación completa, de principio a fin.',
      price: 400,
      duration: '75 min',
      image: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=900&q=85'
    }
  ];

  readonly gallery = [
    {
      src: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=900&q=85',
      alt: 'Herramientas profesionales preparadas para un corte',
      className: 'gallery-tall'
    },
    {
      src: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=900&q=85',
      alt: 'Detalle de un degradado moderno',
      className: ''
    },
    {
      src: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=900&q=85',
      alt: 'Ambiente y sillón de barbería',
      className: ''
    },
    {
      src: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=900&q=85',
      alt: 'Corte masculino realizado por un barbero',
      className: 'gallery-wide'
    }
  ];

  ngOnInit(): void {
    // El carrusel inicia automáticamente. Los controles manuales permanecen disponibles
    // incluso cuando el sistema operativo solicita reducir animaciones.
    this.heroCarouselTimer = setInterval(() => this.nextHeroImage(), 5000);
  }

  ngOnDestroy(): void {
    if (this.heroCarouselTimer) clearInterval(this.heroCarouselTimer);
  }

  nextHeroImage(): void {
    this.activeHeroImage = (this.activeHeroImage + 1) % this.heroImages.length;
  }

  previousHeroImage(): void {
    this.activeHeroImage = (this.activeHeroImage - 1 + this.heroImages.length) % this.heroImages.length;
  }

  selectHeroImage(index: number): void {
    this.activeHeroImage = index;
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  whatsappUrl(serviceName?: string): string {
    const message = serviceName
      ? `Hola, RITUAL Barber Club. Me interesa el servicio: ${serviceName}. ¿Me comparten disponibilidad?`
      : this.whatsappMessage;
    return this.whatsappNumber
      ? `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeMenu();
  }
}