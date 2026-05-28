const fs = require('fs');
const path = require('path');

const srcDir = path.resolve('d:/PROJECT/client/src');
const componentsDir = path.resolve(srcDir, 'components');

const mapping = {
  // Common
  "AvatarInitials.jsx": "common",
  "BackButton.jsx": "common",
  "BeforeAfterSlider.jsx": "common",
  "ChatWidget.jsx": "common",
  "ConfettiEffect.jsx": "common",
  "CountdownTimer.jsx": "common",
  "DribbbleAnimations.jsx": "common",
  "FAQAccordion.jsx": "common",
  "FloatingActionButton.jsx": "common",
  "GlobalBackground.jsx": "common",
  "LiveViewerCount.jsx": "common",
  "MapView.jsx": "common",
  "Navbar.jsx": "common",
  "NotificationDrawer.jsx": "common",
  "PageTransition.jsx": "common",
  "ParallaxHero.jsx": "common",
  "PasswordInput.jsx": "common",
  "PasswordStrength.jsx": "common",
  "PinnedScroll.jsx": "common",
  "ProgressStepper.jsx": "common",
  "ProtectedRoute.jsx": "common",
  "RatingSlider.jsx": "common",
  "SearchBar.jsx": "common",
  "SkeletonLoader.jsx": "common",
  "StatusBadge.jsx": "common",
  "SwipeActions.jsx": "common",
  "TimelineView.jsx": "common",
  "VJBackground.jsx": "common",
  "VoiceSearch.jsx": "common",
  "ui": "common",

  // User
  "AddressAutocomplete.jsx": "user",
  "AppointmentCard.jsx": "user",
  "BookingWizard.jsx": "user",
  "CouponInput.jsx": "user",
  "ProfileCompleteness.jsx": "user",
  "ProviderCard.jsx": "user",
  "QuickRebook.jsx": "user",
  "SlotPicker.jsx": "user",
  "VideoLinkCard.jsx": "user",

  // Provider
  "DragDropCalendar.jsx": "provider",
  "HeatmapCalendar.jsx": "provider",
  "InvoiceDownload.jsx": "provider",
  "PinchZoomCalendar.jsx": "provider",
  "QRCodeCard.jsx": "provider",
  "SlotCard.jsx": "provider",

  // Admin
  "SupportTicket.jsx": "admin"
};

['common', 'user', 'provider', 'admin'].forEach(dir => {
  const p = path.join(componentsDir, dir);
  if (!fs.existsSync(p)) fs.mkdirSync(p);
});

for (const [file, role] of Object.entries(mapping)) {
  const oldPath = path.join(componentsDir, file);
  const newPath = path.join(componentsDir, role, file);
  if (fs.existsSync(oldPath)) {
    fs.renameSync(oldPath, newPath);
  }
}

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(fullPath));
    } else {
      if (fullPath.endsWith('.js') || fullPath.endsWith('.jsx')) {
        results.push(fullPath);
      }
    }
  });
  return results;
}

const allFiles = walk(srcDir);

allFiles.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;

  const importRegex = /(import[\s\S]*?from\s+|import\s*\(\s*)(['"])(.+?)(['"])/g;
  
  content = content.replace(importRegex, (match, prefix, q1, importPath, q2) => {
    if (importPath.startsWith('.')) {
      const dirOfFile = path.dirname(file);
      let oldDirOfFile = dirOfFile;

      for (const [comp, role] of Object.entries(mapping)) {
        const movedCompPath = path.normalize(path.join(componentsDir, role, comp));
        if (path.normalize(file).startsWith(movedCompPath)) {
            const relativeToNewComp = path.relative(movedCompPath, file);
            const oldCompPath = path.join(componentsDir, comp);
            oldDirOfFile = path.dirname(path.join(oldCompPath, relativeToNewComp));
            break;
        }
      }
      
      const oldAbsImport = path.resolve(oldDirOfFile, importPath);
      let newAbsTarget = oldAbsImport;
      
      for (const [comp, role] of Object.entries(mapping)) {
        const compNoExt = comp.endsWith('.jsx') ? comp.slice(0, -4) : comp;
        
        let targetOldAbs;
        let targetOldAbsExt;
        if (comp === 'ui') {
            targetOldAbs = path.normalize(path.join(componentsDir, comp));
            targetOldAbsExt = targetOldAbs;
        } else {
            targetOldAbs = path.normalize(path.join(componentsDir, compNoExt));
            targetOldAbsExt = path.normalize(path.join(componentsDir, comp));
        }

        const normOldAbs = path.normalize(oldAbsImport);
        
        if (comp === 'ui' && normOldAbs.startsWith(targetOldAbs)) {
            const relativeToUi = path.relative(targetOldAbs, normOldAbs);
            newAbsTarget = path.join(componentsDir, role, comp, relativeToUi);
            break;
        } else if (normOldAbs === targetOldAbs || normOldAbs === targetOldAbsExt) {
            newAbsTarget = path.join(componentsDir, role, compNoExt);
            break;
        }
      }
      
      let newRelativePath = path.relative(dirOfFile, newAbsTarget).replace(/\\/g, '/');
      if (!newRelativePath.startsWith('.')) newRelativePath = './' + newRelativePath;
      
      if (newRelativePath !== importPath.replace(/\\/g, '/')) {
          changed = true;
          return prefix + q1 + newRelativePath + q2;
      }
    }
    return match;
  });
  
  if (changed) {
    fs.writeFileSync(file, content, 'utf8');
  }
});

console.log('Reorganization complete.');
