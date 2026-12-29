/**
 * @file settingsEffects.js
 * @description Applica alla scena le scelte del pannello impostazioni.
 */

import { adaptiveQuality } from '../core/adaptiveQuality.js';
import { setNavGridVisible } from '../core/navGrid.js';
import { t } from '../i18n/index.js';
import { customCursor } from './customCursor.js';
import { particleEffects } from './particleEffects.js';
import { settingsPanel } from './settings.js';
import { toast } from './toast.js';

const qualityLabel = (quality) =>
  ['low', 'medium', 'high', 'ultra'].includes(quality) ? t(`quality_${quality}`) : quality;

export function setupSettingsEffects({ hud, navGrid, applyGraphicsQuality }) {
  const initialQuality = settingsPanel.getQuality();
  if (initialQuality === 'auto') {
    adaptiveQuality.setAutoScale(true);
    applyGraphicsQuality(adaptiveQuality.getQualityLevel());
  } else {
    adaptiveQuality.setQualityLevel(initialQuality, true);
    applyGraphicsQuality(initialQuality);
  }

  adaptiveQuality.onChange((level) => {
    applyGraphicsQuality(level);
    if (settingsPanel.getQuality() === 'auto') {
      toast.info(t('toast_quality_adapted', { level: qualityLabel(level) }), 2500);
    }
  });
  if (hud.el) hud.el.style.display = settingsPanel.shouldShowFPS() ? 'flex' : 'none';

  // Settings panel onChange callback
  settingsPanel.onChange((key, value) => {
    if (key === 'theme') {
      toast.info(value === 'light' ? t('toast_theme_light') : t('toast_theme_dark'));
    } else if (key === 'language') {
      toast.info(value === 'it' ? t('toast_lang_it') : t('toast_lang_en'));
    } else if (key === 'quality') {
      if (value === 'auto') {
        adaptiveQuality.setAutoScale(true);
        const effectiveQuality = adaptiveQuality.getQualityLevel();
        applyGraphicsQuality(effectiveQuality);
        toast.info(
          `${t('toast_quality')}: ${t('toast_quality_auto')} (${qualityLabel(effectiveQuality)})`
        );
      } else {
        adaptiveQuality.setQualityLevel(value, true);
        applyGraphicsQuality(value);
        toast.info(`${t('toast_quality')}: ${qualityLabel(value)}`);
      }
    } else if (key === 'showFPS') {
      if (hud.el) hud.el.style.display = value ? 'flex' : 'none';
    } else if (key === 'reduceMotion') {
      if (value) {
        particleEffects.hide();
        customCursor.hide();
      } else {
        particleEffects.show();
        customCursor.show();
      }
    } else if (key === 'hud') {
      setNavGridVisible(navGrid, value === 'nav');
      toast.info(value === 'nav' ? t('toast_hud_nav') : t('toast_hud_std'));
    }
  });

  // Applica lo stato iniziale della griglia in base alla preferenza salvata
  setNavGridVisible(navGrid, document.documentElement.getAttribute('data-hud') === 'nav');
}
