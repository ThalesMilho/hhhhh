document.addEventListener('DOMContentLoaded', () => {
    const loader = document.getElementById('loader');
    const sideMenu = document.getElementById('side-menu');
    const menuToggle = document.getElementById('menu-toggle');
    const fullscreenBtn = document.getElementById('fullscreen-btn');
    const envItems = document.querySelectorAll('.env-list li');
    const roomTitle = document.getElementById('room-title');

    // 1. Simular carregamento (Remover loader após 1.5s)
    setTimeout(() => {
        loader.style.opacity = '0';
        setTimeout(() => loader.style.display = 'none', 500);
    }, 1500);

    // 2. Toggle do Menu Lateral
    menuToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        sideMenu.classList.toggle('expanded');
    });

    // 3. Troca de Ambientes (Visual apenas)
    envItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remover ativo de todos
            envItems.forEach(i => i.classList.remove('active'));
            // Adicionar ao clicado
            item.classList.add('active');
            // Atualizar título
            roomTitle.textContent = item.textContent;
            
            // Fechar menu em mobile após seleção
            if (window.innerWidth <= 768) {
                sideMenu.classList.remove('expanded');
            }
        });
    });

    // 4. Lógica de Fullscreen
    fullscreenBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log(`Erro ao tentar entrar em modo tela cheia: ${err.message}`);
            });
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    });

    // Fechar menu ao clicar fora (UX)
    document.addEventListener('click', (e) => {
        if (!sideMenu.contains(e.target) && sideMenu.classList.contains('expanded')) {
            sideMenu.classList.remove('expanded');
        }
    });
});
