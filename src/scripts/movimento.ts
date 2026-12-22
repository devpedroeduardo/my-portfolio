// A página roda com movimento? Quem decide é o script do <head> (MainLayout), antes da primeira pintura:
// sim por padrão, a não ser que a pessoa tenha apertado a pausa (a escolha fica guardada no navegador).
export const comMovimento = document.documentElement.dataset.movimento === 'on';
