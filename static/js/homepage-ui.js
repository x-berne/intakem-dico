/* ==========================================================================
   RED ORIGEN - Design System 1.0 · Homepage UI (Tabs + Native Dialog Modal)
   Progresive enhancement para Tabs accesibles y <dialog> nativos.
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     01 / TABS ACCESIBLES (.ro-tabs)
     - Selection follows focus
     - Fallback roving tabindex + flechas cuando focusgroup no es nativo
     - Sincronización con hidden="until-found" y evento beforematch
     ------------------------------------------------------------------------ */
  const initTabs = () => {
    const hasNativeFocusgroup = Object.hasOwn(HTMLElement.prototype, 'focusGroup');
    const tabGroups = document.querySelectorAll('.ro-tabs');

    tabGroups.forEach((group) => {
      const tablist = group.querySelector('.ro-tabs__list');
      if (!tablist) return;

      const tabs = Array.from(tablist.querySelectorAll('.ro-tabs__tab'));
      const panels = Array.from(group.querySelectorAll('.ro-tabs__panel'));
      if (!tabs.length || !panels.length) return;

      if (!hasNativeFocusgroup) {
        tablist.setAttribute('role', 'tablist');
        tabs.forEach((tab) => tab.setAttribute('role', 'tab'));
      }

      const panelByTabId = new Map();
      panels.forEach((panel) => {
        const labelledBy = panel.getAttribute('aria-labelledby');
        if (labelledBy) panelByTabId.set(labelledBy, panel);
      });

      const selectTab = (selectedTab, { scrollIntoView = true } = {}) => {
        tabs.forEach((tab) => {
          const isSelected = tab === selectedTab;
          tab.setAttribute('aria-selected', String(isSelected));
          tab.toggleAttribute('focusgroupstart', isSelected);
          if (!hasNativeFocusgroup) {
            tab.tabIndex = isSelected ? 0 : -1;
          }

          const panel = panelByTabId.get(tab.id);
          if (panel) {
            if (isSelected) {
              panel.hidden = false;
              panel.tabIndex = 0;
            } else {
              panel.hidden = 'until-found';
              panel.removeAttribute('tabindex');
            }
          }
        });

        if (scrollIntoView && typeof selectedTab.scrollIntoView === 'function') {
          try {
            selectedTab.scrollIntoView({
              block: 'nearest',
              inline: 'nearest',
              container: 'nearest',
            });
          } catch (_err) {
            selectedTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          }
        }
      };

      // Estado inicial consistente
      const initialTab =
        tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') || tabs[0];
      selectTab(initialTab, { scrollIntoView: false });

      tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
          selectTab(tab);
        });

        tab.addEventListener('focus', () => {
          if (tab.getAttribute('aria-selected') !== 'true') {
            selectTab(tab);
          }
        });

        if (!hasNativeFocusgroup) {
          tab.addEventListener('keydown', (event) => {
            let nextIndex = null;
            if (event.key === 'ArrowRight') {
              nextIndex = (index + 1) % tabs.length;
            } else if (event.key === 'ArrowLeft') {
              nextIndex = (index - 1 + tabs.length) % tabs.length;
            } else if (event.key === 'Home') {
              nextIndex = 0;
            } else if (event.key === 'End') {
              nextIndex = tabs.length - 1;
            }

            if (nextIndex !== null) {
              event.preventDefault();
              tabs[nextIndex].focus();
            }
          });
        }
      });

      // Find-in-page: revela el panel y sincroniza el tab activo
      panels.forEach((panel) => {
        panel.addEventListener('beforematch', () => {
          const tabId = panel.getAttribute('aria-labelledby');
          const matchingTab = tabs.find((tab) => tab.id === tabId);
          if (matchingTab) {
            selectTab(matchingTab);
          }
        });
      });
    });
  };

  /* ------------------------------------------------------------------------
     02 / MODALES NATIVOS (<dialog class="ro-modal">)
     - Fallback para command="show-modal" / command="close" si no es nativo
     - Fallback para closedby="any" (click fuera con pointerdown + pointerup)
     - Limpieza de dialog.returnValue al cerrar
     ------------------------------------------------------------------------ */
  const initModals = () => {
    const dialogs = document.querySelectorAll('dialog.ro-modal');

    dialogs.forEach((dialog) => {
      dialog.addEventListener('close', () => {
        dialog.returnValue = '';
      });
    });

    // Fallback para Invoker Commands (command / commandfor)
    if (!('commandForElement' in HTMLButtonElement.prototype)) {
      document.addEventListener('click', (event) => {
        const trigger = event.target.closest('button[command][commandfor]');
        if (!trigger) return;

        const targetId = trigger.getAttribute('commandfor');
        const command = trigger.getAttribute('command');
        const target = targetId ? document.getElementById(targetId) : null;
        if (!(target instanceof HTMLDialogElement)) return;

        if (command === 'show-modal' && !target.open) {
          target.showModal();
        } else if (command === 'close' && target.open) {
          target.close();
        }
      });
    }

    // Fallback para light-dismiss (closedby="any")
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (event, dialog) => {
        const rect = dialog.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };

      document.querySelectorAll('dialog.ro-modal[closedby="any"]').forEach((dialog) => {
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (event) => {
          pressedOutside = isOutside(event, dialog);
        });
        dialog.addEventListener('pointerup', (event) => {
          if (pressedOutside && isOutside(event, dialog)) {
            dialog.close();
          }
          pressedOutside = false;
        });
      });
    }
  };

  /* ------------------------------------------------------------------------
     03 / AOS + CIERRE DEL MENÚ MOBILE
     ------------------------------------------------------------------------ */
  const initLayoutHelpers = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (window.AOS) {
      window.AOS.init({
        duration: prefersReducedMotion ? 0 : 600,
        once: true,
        offset: 48,
        disable: prefersReducedMotion,
      });
    }

    const mobileNav = document.getElementById('mobileNavMenu');
    if (mobileNav && window.bootstrap && window.bootstrap.Collapse) {
      mobileNav.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          if (mobileNav.classList.contains('show')) {
            window.bootstrap.Collapse.getOrCreateInstance(mobileNav).hide();
          }
        });
      });
    }
  };

  const boot = () => {
    initTabs();
    initModals();
    initLayoutHelpers();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
