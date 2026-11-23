(() => {
  const section = document.querySelector('[data-cat2-level="2"]');
  if (!section) return;
  const captions = {
    ko: [
      "카테고리 설정을 위해 'Implant interface' 메뉴로 진입하세요",
      '스크류 채널이 잘 잡혔나 확인하기 위해 반투명 모드로 전환, 확인바랍니다.',
      '스크류 채널 형상 별 유형(카테고리)를 지정하세요. ',
      '3개의 인터페이스가 있습니다.',
      '첫번째는 아무런 설정을 하지 않고',
      '그 다음에는 2개의 층을 별도로 설정하지 않고, 한번에 맨 바닥과 천장만 찍겠습니다.',
      '1개의 층으로만 잡은 모습',
      '마지막은 각 층마다 별도로 설정을 하겠습니다.',
      '<span style="color:#ff0000">빨간색 벽</span> 먼저 설정 후 <span style="color:#00b0ef">파란색 벽</span>을 설정했습니다',
      '계산 후 결과를 체크하겠습니다.',
      '사진 속 왼쪽부터\n2개 층 별도로 설정/ 한 개 층만 설정/ 아무런 설정 없음',
      '설정(좌)-시뮬레이션 결과(우)\n두 개의 층 모두 바닥의 평평한 면이 구현된 모습',
      '설정(좌)-시뮬레이션 결과(우)\n설정을 안 한 위의 층은 평평하지 않고 경사지게 가공되는 모습',
      '설정(좌) - 시뮬레이션 결과(우)\n두 개의 층 모두 다 경사지게 가공되는 모습.'
    ],
    en: [
      "Open the 'Implant interface' menu to set the category.",
      'Switch to translucent mode and check that the screw channel has been detected correctly.',
      'Assign a type (category) for each screw channel geometry. ',
      'There are three interfaces.',
      'For the first interface, leave all settings unchanged.',
      'Next, instead of setting the two layers separately, select only the bottommost floor and the ceiling in one operation.',
      'The interface is defined as a single layer.',
      'For the last interface, set each layer separately.',
      'Set the <span style="color:#ff0000">red wall</span> first, then the <span style="color:#00b0ef">blue wall</span>.',
      'Check the results after calculation.',
      'From left to right in the image:\nTwo layers set separately / One layer set / No settings',
      'Settings (left) - Simulation result (right)\nThe flat floors are reproduced on both layers.',
      'Settings (left) - Simulation result (right)\nThe upper layer, which was not configured, is machined with a slope instead of a flat floor.',
      'Settings (left) - Simulation result (right)\nBoth layers are machined with sloping floors.'
    ],
    ja: [
      "カテゴリーを設定するために「Implant interface」メニューを開いてください。",
      'スクリューチャンネルが正しく検出されているか確認するため、半透明モードに切り替えて確認してください。',
      'スクリューチャンネルの形状ごとにタイプ（カテゴリー）を指定してください。',
      'インターフェースが3つあります。',
      '最初のインターフェースでは何も設定しません。',
      '次は2つの層を個別に設定せず、一度に最下部の底面と天井面のみを選択します。',
      '1つの層として設定した状態です。',
      '最後は各層を個別に設定します。',
      '<span style="color:#ff0000">赤い壁</span>を先に設定し、その後<span style="color:#00b0ef">青い壁</span>を設定しました。',
      '計算後の結果を確認します。',
      '画像の左から順に\n2層を個別に設定 / 1層のみ設定 / 設定なし',
      '設定（左）- シミュレーション結果（右）\n両方の層で底面が平面に加工されています。',
      '設定（左）- シミュレーション結果（右）\n設定していない上の層は、平面ではなく傾斜した状態で加工されています。',
      '設定（左）- シミュレーション結果（右）\n両方の層が傾斜した状態で加工されています。'
    ],
    es: [
      "Abra el menú 'Implant interface' para configurar la categoría.",
      'Cambie al modo translúcido y compruebe que el canal de tornillo se haya detectado correctamente.',
      'Asigne un tipo (categoría) según la geometría del canal de tornillo. ',
      'Hay tres interfaces.',
      'Para la primera interfaz, no se realiza ninguna configuración.',
      'A continuación, en lugar de configurar las dos capas por separado, seleccione solo la base inferior y el techo en una sola operación.',
      'La interfaz está definida como una sola capa.',
      'Para la última interfaz, configure cada capa por separado.',
      'Primero se configuró la <span style="color:#ff0000">pared roja</span> y después la <span style="color:#00b0ef">pared azul</span>.',
      'Comprobaremos los resultados después del cálculo.',
      'De izquierda a derecha en la imagen:\nDos capas configuradas por separado / Una sola capa configurada / Sin configurar',
      'Configuración (izquierda) - Resultado de simulación (derecha)\nLa base plana se reproduce en ambas capas.',
      'Configuración (izquierda) - Resultado de simulación (derecha)\nLa capa superior, que no se configuró, se mecaniza inclinada en lugar de plana.',
      'Configuración (izquierda) - Resultado de simulación (derecha)\nAmbas capas se mecanizan con bases inclinadas.'
    ]
  };
  const insertedPhotoCaption = {ko:'두 개의 층을 모두 다 잡은 모습',en:'Both layers are fully defined.',ja:'2つの層を両方とも設定した状態',es:'Ambas capas están completamente definidas.'};
  Object.entries(captions).forEach(([lang, texts]) => texts.splice(8, 0, insertedPhotoCaption[lang]));
  const figures = [...section.querySelectorAll('.internal-images > .internal-image-card')];
  figures.forEach(figure => {
    figure.classList.add('cat2-step');
    if (!figure.querySelector('figcaption')) figure.append(document.createElement('figcaption'));
  });
  function render() {
    const lang = document.documentElement.lang;
    const texts = captions[lang] || captions.en;
    const overview = section.querySelector('[data-cat2-overview-caption]');
    if (overview) overview.textContent = {ko:'<한눈에 보기>',en:'<At a glance>',ja:'<ひと目で確認>',es:'<De un vistazo>'}[lang] || '<At a glance>';
    const linkLabels = {ko:'링크',en:'Link',ja:'リンク',es:'Enlace'};
    figures.forEach((figure, index) => {
      const caption = figure.querySelector('figcaption');
      caption.style.fontWeight = '700';
      caption.innerHTML = `${index + 1}. ${texts[index]}`;
      figure.querySelector('img').alt = `CAT2 - 2 / ${String(index + 1).padStart(2, '0')}`;
      if (index === 2) {
        const link = document.createElement('a');
        link.href = `사용자%20매뉴얼.html?lang=${encodeURIComponent(lang)}#feature-screw-channel-category`;
        link.textContent = linkLabels[lang] || linkLabels.en;
        caption.append(link);
      }
    });
  }
  new MutationObserver(render).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  render();
})();
