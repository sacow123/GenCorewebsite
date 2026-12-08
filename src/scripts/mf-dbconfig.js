// MillFix DB controller, extracted from the manual; loaded after its data.
(() => {
      const modal = document.getElementById('template-modal');
      const closeBtn = document.getElementById('template-modal-close');
      const modalTitle = document.getElementById('template-modal-title');
      const modalBody = document.getElementById('template-modal-body');

      function closeTemplateModal() {
        window.TemplateArticleNavigation.back('mf');
      }

      closeBtn.addEventListener('click', closeTemplateModal);



      const dbConfigSection = document.getElementById('sec-mf-hd-dbconfig');
      const templateGroups = document.getElementById('dbconfig-template-groups');
      const materialFilters = document.getElementById('dbconfig-material-filters');
      const prosthesisFilters = document.getElementById('dbconfig-prosthesis-filters');
      const prosthesisDetail = document.getElementById('dbconfig-prosthesis-detail');
      const emptyFilterState = document.getElementById('dbconfig-filter-empty');

      if (dbConfigSection && templateGroups && materialFilters && prosthesisFilters && prosthesisDetail && emptyFilterState) {
        const allFilterValue = '__all__';
        let selectedMaterial = allFilterValue;
        let selectedProsthesisFamily = allFilterValue;
        let selectedProsthesisDetail = allFilterValue;
        const templateRecords = [];

        function getFilterText(key, fallback) {
          return typeof getI18nText === 'function' ? getI18nText(currentLang, key, fallback) : fallback;
        }

        function getProsthesisType(title) {
          const normalized = title.replace(/_/g, ' ').replace(/\s+/g, ' ').toLowerCase();
          if (normalized.includes('abutment crown bridge')) return 'Abutment Crown Bridge';
          if (normalized.includes('abutment crown')) return 'Abutment Crown';
          if (normalized.includes('inlay/crown bridge')) return 'Inlay/Crown Bridge';
          if (normalized.includes('inlay/onlay bridge')) return 'Inlay/Onlay Bridge';
          if (normalized.includes('inlay/onlay')) return 'Inlay/Onlay';
          if (normalized.includes('coping/crown bridge')) return 'Coping/Crown Bridge';
          if (normalized.includes('crown/scrp bridge')) return 'Crown/SCRP Bridge';
          if (normalized.includes('crown bridge')) return 'Crown Bridge';
          if (normalized.includes('coping bridge')) return 'Coping Bridge';
          if (normalized.includes('coping/crown') || normalized.includes('coping crown')) return 'Coping/Crown';
          if (normalized.includes('over structure')) return 'Over Structure';
          if (normalized.includes('full denture')) return 'Full Denture';
          if (normalized.includes('flex')) return 'Flexible Denture';
          if (normalized.includes('denture teeth')) return 'Denture Teeth';
          if (normalized.includes('partial framework')) return 'Partial Framework';
          if (normalized.includes('partial frame')) return 'Partial Frame';
          if (normalized.includes('coping')) return 'Coping';
          if (normalized.includes('crown')) return 'Crown';
          return 'Other';
        }

        const prosthesisFamilies = [
          { key: 'Abutment', label: 'Abutment' },
          { key: 'Crown', label: 'Crown' },
          { key: 'Bridge', label: 'Bridge' },
          { key: 'InlayOnlay', label: 'Inlay / Onlay' },
          { key: 'Coping', label: 'Coping' },
          { key: 'OverStructure', label: 'Over Structure' },
          { key: 'DentureFrame', label: 'Denture & Frame' }
        ];

        function getProsthesisFamily(prosthesis) {
          if (prosthesis.startsWith('Abutment')) return 'Abutment';
          if (prosthesis.startsWith('Inlay')) return 'InlayOnlay';
          if (prosthesis.startsWith('Coping')) return 'Coping';
          if (prosthesis.includes('Bridge')) return 'Bridge';
          if (prosthesis === 'Crown') return 'Crown';
          if (prosthesis === 'Over Structure') return 'OverStructure';
          return 'DentureFrame';
        }

        function getFamilyIcon(family) {
          const icons = {
            Abutment: '<img src="assets/images/dbconfig-filter-icons/abutment-purple.webp" alt="">',
            Crown: '<img src="assets/images/dbconfig-filter-icons/crown-purple.webp" alt="">',
            Bridge: '<img src="assets/images/dbconfig-filter-icons/bridge-purple.webp" alt="">',
            InlayOnlay: '<img src="assets/images/dbconfig-filter-icons/inlay-onlay-purple.webp" alt="">',
            Coping: '<img src="assets/images/dbconfig-filter-icons/coping-purple.webp" alt="">',
            OverStructure: '<img src="assets/images/dbconfig-filter-icons/over-structure-purple.webp" alt="">',
            DentureFrame: '<img src="assets/images/dbconfig-filter-icons/denture-frame-purple.webp" alt="">'
          };
          return icons[family] || icons.DentureFrame;
        }

        Array.from(templateGroups.children).forEach((group) => {
          const material = group.querySelector('h4')?.textContent.trim();
          const items = Array.from(group.querySelectorAll('.card-list > li'));
          if (!material || !items.length) return;
          group.dataset.dbconfigMaterial = material;
          items.forEach((item) => {
            const title = item.textContent.trim();
            const prosthesis = getProsthesisType(title);
            const prosthesisFamily = getProsthesisFamily(prosthesis);
            item.dataset.dbconfigMaterial = material;
            item.dataset.dbconfigProsthesis = prosthesis;
            item.dataset.dbconfigProsthesisFamily = prosthesisFamily;
            const canonical = window.MfHybridDbconfig?.records.find(r => r.title === title);
            if (canonical) {
              canonical.filterMemberships.forEach(m => templateRecords.push({item, group, material, prosthesis:m.type, prosthesisFamily:({'Inlay/Onlay':'InlayOnlay','Over Structure':'OverStructure','Denture & Frame':'DentureFrame'})[m.family] || m.family}));
            } else templateRecords.push({ item, group, material, prosthesis, prosthesisFamily });
          });
        });

        const materials = [...new Set(templateRecords.map((record) => record.material))];
        function getAvailableRecords() {
          return templateRecords.filter((record) => selectedMaterial === allFilterValue || record.material === selectedMaterial);
        }

        function createFilterButton(label, value, isActive, onClick) {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'dbconfig-filter-button' + (isActive ? ' is-active' : '');
          button.textContent = label;
          button.setAttribute('aria-pressed', String(isActive));
          button.addEventListener('click', onClick);
          return button;
        }

        function renderMaterialFilters() {
          materialFilters.replaceChildren();
          materialFilters.appendChild(createFilterButton(getFilterText('db-filter-all', '전체'), allFilterValue, selectedMaterial === allFilterValue, () => {
            selectedMaterial = allFilterValue;
            selectedProsthesisFamily = allFilterValue;
            selectedProsthesisDetail = allFilterValue;
            renderFilters();
          }));
          materials.forEach((material) => {
            materialFilters.appendChild(createFilterButton(material, material, selectedMaterial === material, () => {
              selectedMaterial = material;
              selectedProsthesisFamily = allFilterValue;
              selectedProsthesisDetail = allFilterValue;
              renderFilters();
            }));
          });
        }

        function renderProsthesisFilters() {
          const availableRecords = getAvailableRecords();
          const availableFamilies = new Set(availableRecords.map((record) => record.prosthesisFamily));
          if (selectedProsthesisFamily !== allFilterValue && !availableFamilies.has(selectedProsthesisFamily)) {
            selectedProsthesisFamily = allFilterValue;
            selectedProsthesisDetail = allFilterValue;
          }
          prosthesisFilters.replaceChildren();
          prosthesisFamilies.filter((family) => availableFamilies.has(family.key)).forEach((family) => {
            const isActive = selectedProsthesisFamily === family.key;
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'dbconfig-prosthesis-type' + (isActive ? ' is-active' : '');
            button.setAttribute('aria-pressed', String(isActive));
            button.innerHTML = '<span class="dbconfig-prosthesis-icon">' + getFamilyIcon(family.key) + '</span><span>' + family.label + '</span>';
            button.addEventListener('click', () => {
              selectedProsthesisFamily = isActive ? allFilterValue : family.key;
              selectedProsthesisDetail = allFilterValue;
              renderFilters();
            });
            prosthesisFilters.appendChild(button);
          });

          const details = selectedProsthesisFamily === allFilterValue ? [] : [...new Set(availableRecords
            .filter((record) => record.prosthesisFamily === selectedProsthesisFamily)
            .map((record) => record.prosthesis))];
          if (selectedProsthesisDetail !== allFilterValue && !details.includes(selectedProsthesisDetail)) selectedProsthesisDetail = allFilterValue;
          prosthesisDetail.replaceChildren();
          prosthesisDetail.hidden = details.length === 0;
          if (details.length) {
            prosthesisDetail.appendChild(createFilterButton(getFilterText('db-filter-all', '전체'), allFilterValue, selectedProsthesisDetail === allFilterValue, () => {
              selectedProsthesisDetail = allFilterValue;
              renderFilters();
            }));
            details.forEach((detail) => {
              prosthesisDetail.appendChild(createFilterButton(detail, detail, selectedProsthesisDetail === detail, () => {
                selectedProsthesisDetail = detail;
                renderFilters();
              }));
            });
          }
        }

        function updateProsthesisDetailConnector() {
          const activeButton = prosthesisFilters.querySelector('.dbconfig-prosthesis-type.is-active');
          if (!activeButton || prosthesisDetail.hidden) return;
          const activeRect = activeButton.getBoundingClientRect();
          const detailRect = prosthesisDetail.getBoundingClientRect();
          const connectorPosition = activeRect.left + (activeRect.width / 2) - detailRect.left;
          prosthesisDetail.style.setProperty('--dbconfig-detail-connector-x', connectorPosition + 'px');
        }

        function applyFilters() {
          let visibleCount = 0;
          const itemVisibility = new Map(templateRecords.map(r => [r.item,false]));
          templateRecords.forEach((record) => {
            const visible = (selectedMaterial === allFilterValue || record.material === selectedMaterial)
              && (selectedProsthesisFamily === allFilterValue || record.prosthesisFamily === selectedProsthesisFamily)
              && (selectedProsthesisDetail === allFilterValue || record.prosthesis === selectedProsthesisDetail);
            if (visible) itemVisibility.set(record.item, true);
            if (visible) visibleCount += 1;
          });
          itemVisibility.forEach((visible,item) => { item.hidden = !visible; });
          [...new Set(templateRecords.map((record) => record.group))].forEach((group) => {
            group.hidden = !Array.from(group.querySelectorAll('.card-list > li')).some((item) => !item.hidden);
          });
          emptyFilterState.hidden = visibleCount !== 0;
        }

        function renderFilters() {
          renderMaterialFilters();
          renderProsthesisFilters();
          applyFilters();
          requestAnimationFrame(updateProsthesisDetailConnector);
        }

        window.addEventListener('resize', updateProsthesisDetailConnector);
        renderFilters();
        window.refreshDbconfigFilters = renderFilters;
      }

      dbConfigSection?.addEventListener('click', (e) => {
        const item = e.target.closest('.card-list li');
        if (!item || !dbConfigSection.contains(item)) return;
        openTemplateModalByTitle(item.textContent.trim(), true);
      });

      function openTemplateModalByTitle(title, pushHistory = false) {
        const canonical = window.MfHybridDbconfig?.render(title, typeof currentLang === 'undefined' ? 'ko' : currentLang);
        if (canonical) {
          modalTitle.textContent = canonical.title;
          modalBody.innerHTML = canonical.html;
          window.TemplateArticleNavigation.show('mf', canonical.title, pushHistory);
          return;
        }

        modalTitle.textContent = title;
        
        let db = null;
            if (typeof currentLang !== 'undefined') {
              if (currentLang === 'ko' && typeof dbConfigDataKO !== 'undefined') db = dbConfigDataKO;
              else if (currentLang === 'ja' && typeof dbConfigDataJA !== 'undefined') db = dbConfigDataJA;
              else if (currentLang === 'zh' && typeof dbConfigDataZH !== 'undefined') db = dbConfigDataZH;
              else if (currentLang === 'es' && typeof dbConfigDataES !== 'undefined') db = dbConfigDataES;
            }
            if (!db && typeof dbConfigDataEN !== 'undefined') db = dbConfigDataEN; // Fallback to English
            
            if (db && db[title]) {
        if (title.startsWith('Hybrid Ceramic_') && window.GenCoreHybridTemplateCard) {
                const language = typeof currentLang !== 'undefined' ? currentLang : 'en';
                modalBody.innerHTML = window.GenCoreHybridTemplateCard.render({ title, sourceText: db[title], lang: language });
                window.TemplateArticleNavigation.show('mf', title, pushHistory);
                modalBody.scrollTop = 0;

          return;
        }
        if (/^(PMMA|PEEK|Wax|Zirconia)_/.test(title) && window.GenCoreMaterialTemplateCard) {
          const language = typeof currentLang !== 'undefined' ? currentLang : 'en';
          modalBody.innerHTML = window.GenCoreMaterialTemplateCard.render({ title, sourceText: db[title], lang: language });
          window.TemplateArticleNavigation.show('mf', title, pushHistory);
          modalBody.scrollTop = 0;

          return;
        }
              const japaneseText = currentLang === 'ja' ? db[title] : null;
              // Keep the English source as the rendering blueprint so that headings,
              // bullets, tables, and embedded images retain exactly the same layout.
              // Only the rendered text is replaced with its Japanese counterpart.
              let text = japaneseText && typeof dbConfigDataEN !== 'undefined' && dbConfigDataEN[title]
                ? dbConfigDataEN[title]
                : db[title];
              let lines = text.split('\n').map(l => l.trim()).filter(l => l);
              let japaneseLines = japaneseText ? japaneseText.split('\n').map(l => l.trim()).filter(l => l) : null;
              
              // Remove frontmatter robustly
              let startIdx = 0;
              for (let i = 0; i < lines.length; i++) {
                if (lines[i].includes('템플릿을 사용하기 위한 조건') || lines[i].includes('The conditions for selecting') || lines[i].includes('この戦略（テンプレート）を選択するための条件') || lines[i].includes('조정 가능한 항목들') || lines[i].includes('Overwritable processes') || lines[i].includes('上書き可能なプロセス')) {
                  startIdx = i;
                  break;
                }
              }
              
              if (startIdx > 0 && startIdx < lines.length) {
                // Slice everything before the condition block
                lines = lines.slice(startIdx);
                if (japaneseLines) japaneseLines = japaneseLines.slice(startIdx);
              }

            let htmlContent = '';
            
            const headers = [
              "The conditions for selecting", "템플릿을 사용하기 위한 조건", "선택 조건", "You can select this template,",
              "この戦略（テンプレート）を選択するための条件",
              "What it needs to Prepare", "준비해야 할 사항", "준비 사항", "해당 템플릿으로 가공하기 위해 준비해야할 것들",
              "この戦略（テンプレート）のために準備する必要があるもの",
              "Overwritable processes", "덮어쓸 수 있는 공정", "세부 설정", "조정 가능한 항목들",
              "上書き可能なプロセス",
              "User-defined area", "사용자 정의 영역", "사용자 정의 영역을 사용하실 수 있습니다.",
              "使用可能なユーザー定義領域（UDA）カテゴリ",
              "Tools list used", "사용된 공구 목록",
              "Tools used in this strategy", "해당 템플릿에 사용되는 공구 목록", "사용되는 공구", "해당 템플릿에서 사용되는 공구 목록", "この戦略（テンプレート）で使用されるツール"
            ];
            
            let inTable = false;
            let tableRow = [];
            let categoryItems = [];

            function flushCategories() {
              if (categoryItems.length > 0) {
                htmlContent += '<div style="column-count: 2; column-gap: 20px; margin-bottom: 12px;">';
                for (let j = 0; j < categoryItems.length; j++) {
                  let parts = categoryItems[j].split(':');
                  htmlContent += '<div style="font-weight: 700; display: flex; gap: 8px; margin-bottom: 12px; break-inside: avoid;"><span style="width: 9px; height: 9px; background: #a855f7; border-radius: 50%; margin-top: 8px; flex-shrink: 0;"></span><span>' + parts[0] + ': <span style="color: #d946ef; font-style: italic;">' + parts.slice(1).join(':') + '</span></div>';
                }
                htmlContent += '</div>';
                categoryItems = [];
              }
            }
            
            for (let i = 0; i < lines.length; i++) {
              const line = lines[i];
              if (line === '댓글'  || line === '??') continue;
              
              let textContentWithoutDash = line.replace(/^(-+)/, '').trim();
              let isCategory = textContentWithoutDash.startsWith('Category') || textContentWithoutDash.startsWith('유형') || textContentWithoutDash.startsWith('カテゴリ');
              
              if (!isCategory) {
                flushCategories();
              }
              
              if (isCategory) {
                categoryItems.push(textContentWithoutDash);
                continue;
              }
              
              let isHeader = false;
              for (const h of headers) {
                if (line.toLowerCase().includes(h.toLowerCase())) {
                  isHeader = true;
                  break;
                }
              }
              if (line.includes('선택 사항') || line.toLowerCase().includes('optional')) {
                isHeader = false;
              }
              
              if (isHeader) {
                if (inTable) {
                  if (tableRow.length > 0) {
                    while (tableRow.length < 3) tableRow.push('');
                    htmlContent += '<tr style="border-bottom: 1px solid #e5e7eb;"><td style="padding: 15px; font-weight: 700;">' + tableRow[0] + '</td><td style="padding: 15px;">' + tableRow[1] + '</td><td style="padding: 15px; color: #6b7280;">' + tableRow[2] + '</td></tr>';
                  }
                  htmlContent += '</tbody></table></div>'; 
                  inTable = false; 
                  tableRow = []; 
                }
                if (htmlContent !== '') {
                  htmlContent += '<hr style="margin: 32px 0 24px; border: 0; border-top: 1px solid #e5e7eb; clear: both;">';
                }
                htmlContent += '<h4 style="color: #1f2937; font-size: 24px; margin-bottom: 24px; font-weight: 700;">' + line + '</h4>';
                
                if (line.toLowerCase().includes("tool") || line.includes("공구") || line.includes("ツール")) {
                  inTable = true;
                  htmlContent += '</span><div style="overflow-x: auto;"><table style="width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 20px; text-align: left;">';
                  htmlContent += '<thead><tr style="background: #f9fafb; border-bottom: 2px solid #e5e7eb;"><th style="padding: 15px;">Tool#</th><th style="padding: 15px;">Name</th><th style="padding: 15px;">Comment</th></tr></thead><tbody>';
                  while (i + 1 < lines.length && (lines[i+1].includes('Tool pocket #') || lines[i+1] === 'Tools' || lines[i+1] === 'Comment' || lines[i+1].includes('ツールポケット') || lines[i+1] === 'ツール' || lines[i+1] === 'コメント')) {
                    i++;
                  }
                }
                continue;
              }
              
              if (inTable) {
                if (line === 'T35' || line.startsWith('T3') || line.startsWith('T4') || line.match(/^T\d+/)) {
                  if (tableRow.length > 0) {
                    while (tableRow.length < 3) tableRow.push('');
                    htmlContent += '<tr style="border-bottom: 1px solid #e5e7eb;"><td style="padding: 15px; font-weight: 600;">' + tableRow[0] + '</td><td style="padding: 15px;">' + tableRow[1] + '</td><td style="padding: 15px; color: #6b7280;">' + tableRow[2] + '</td></tr>';
                  }
                  tableRow = [line];
                } else {
                  tableRow.push(line);
                }
                continue;
              }
              
              if (line.length > 0) {
                let dashMatch = line.match(/^(-+)/);
                let dashCount = dashMatch ? dashMatch[1].length : 0;
                let textContent = line.replace(/^(-+)/, '').trim();

                if (dashCount === 0) {
                    if (textContent.includes(':') && (
                        textContent.startsWith('Calculate') || textContent.startsWith('Allowance') || 
                        textContent.startsWith('Add. Allowance') || textContent.startsWith('Boundary') || 
                        textContent.startsWith('계산') || textContent.startsWith('여유량') || textContent.startsWith('추가') || textContent.startsWith('증분식')
                    )) {
                        dashCount = 2;
                    } else if (textContent === 'General settings' || textContent === '일반 설정' || textContent === '조정 가능한 항목들' || textContent === '사용자 정의 영역을 사용하실 수 있습니다.' || textContent.includes('User-defined area')) {
                        dashCount = 0;
                    } else if (textContent === '증분식 경계 옵셋' || textContent === '증분식 경계 각도' || textContent === 'Incremental Boundary offset' || textContent === 'Incremental Boundary angle') {
                        dashCount = 1;
                    } else if (textContent.startsWith('만약') || textContent.startsWith('Increase these')) {
                        dashCount = 2;
                    } else if (textContent.startsWith('유형') || textContent.startsWith('Category')) {
                        dashCount = 1;
                    } else {
                        let isDesc = false;
                        if (textContent.endsWith('tool') || textContent.endsWith('.') || textContent.includes('가공합니다') || textContent.includes('시도해보세요') || textContent.includes('늘려보세요') || textContent.includes('권장합니다') || textContent.includes('됩니다') || textContent.includes('바랍니다') || textContent.startsWith('Finishing process') || textContent.startsWith('Occlusal groove') || textContent.startsWith('Roughing process') || textContent.startsWith('Rest machining') || textContent.includes('이용해 정삭합니다') || textContent.includes('위해 사용됩니다')) {
                            isDesc = true;
                        }
                        
                        if (isDesc) {
                            dashCount = 1;
                        } else {
                            dashCount = 0;
                        }
                    }
                }

                let marginLeft = dashCount * 30; // 30px per dash
                  
                  if (textContent === 'General settings' || textContent === '일반 설정') {
                    htmlContent += '</span><img loading="lazy" src="./assets/images/sec-mf-Dbconfig/Boundaryoffsetangle_ko.webp" style="float: right; width: 40%; max-width: 320px; border-radius: 8px; margin: 0 0 16px 24px; object-fit: contain; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">';
                  }

                if (textContent.includes(':')) {
                  const parts = textContent.split(':');
                  htmlContent += '<div style="margin-bottom: 12px; font-weight: 700; display: flex; gap: 8px; margin-left: ' + marginLeft + 'px;"><span style="width: 9px; height: 9px; background: #a855f7; border-radius: 50%; margin-top: 8px; flex-shrink: 0;"></span><span>' + parts[0] + ': <span style="color: #d946ef; font-style: italic;">' + parts.slice(1).join(':') + '</span></div>';
                } else if (dashCount === 0) {
                  // Bold subheader (level 1 or any text without bullet-inducing characters)
                  htmlContent += '<div style="margin: 24px 0 12px ' + marginLeft + 'px; font-size: 21px; font-weight: 700; color: #4b5563;">' + textContent + '</div>';
                } else {
                  // Bullet point
                  // Use • for all items that have a dashCount > 0, or those that fail the bold subheader check.
                  htmlContent += '<div style="margin-bottom: 12px; font-weight: 700; color: #4b5563; margin-left: ' + marginLeft + 'px; display: flex; align-items: flex-start;"><span style="margin-right: 12px; flex-shrink: 0;">•</span><span>' + textContent + '</span></div>';
                }
              }
            }
            
            flushCategories();
            
            if (inTable) {
              if (tableRow.length > 0) {
                while (tableRow.length < 3) tableRow.push('');
                htmlContent += '<tr style="border-bottom: 1px solid #e5e7eb;"><td style="padding: 15px; font-weight: 600;">' + tableRow[0] + '</td><td style="padding: 15px;">' + tableRow[1] + '</td><td style="padding: 15px; color: #6b7280;">' + tableRow[2] + '</td></tr>';
              }
              htmlContent += '</tbody></table></div>';
            }
            
            if (japaneseLines) {
              lines.forEach((sourceLine, index) => {
                const translatedLine = japaneseLines[index];
                if (translatedLine && translatedLine !== sourceLine) {
                  htmlContent = htmlContent.split(sourceLine).join(translatedLine);
                  const sourceParts = sourceLine.split(':');
                  const translatedParts = translatedLine.split(':');
                  if (sourceParts.length > 1 && translatedParts.length > 1) {
                    htmlContent = htmlContent.split(sourceParts[0]).join(translatedParts[0]);
                    htmlContent = htmlContent.split(sourceParts.slice(1).join(':')).join(translatedParts.slice(1).join(':'));
                  }
                }
              });
            }
            modalBody.innerHTML = htmlContent;
          } else {
            modalBody.innerHTML = '<p><span data-i18n="mf-auto-819">데이터를 불러올 수 없습니다.</span></p>';
          }
          
          window.TemplateArticleNavigation.show('mf', title, pushHistory);
          modalBody.scrollTop = 0;

      }

      function checkHashForTemplate() {
        const hash = window.location.hash;
        if (hash.startsWith('#template-')) {
          const title = decodeURIComponent(hash.replace('#template-', ''));
          openTemplateModalByTitle(title);
        }
      }

      window.addEventListener('hashchange', checkHashForTemplate);
      window.addEventListener('gencore-language-changed', () => {
        if (modal.classList.contains('active')) openTemplateModalByTitle(modalTitle.textContent, false);
      });
      checkHashForTemplate();
    })();
