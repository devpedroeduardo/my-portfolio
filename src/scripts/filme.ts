// Ponto de entrada: liga o motor. Cada componente registra a própria cena; os títulos valem para a página toda.
import { cena, ligar } from './motor';

ligar();
cena('#main', () => import('./cenas/titulos'));
