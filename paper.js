/* uniquenot • Defter görünümü. Sadece görünüm tercihleri tarayıcıda saklanır. */
((win) => {
  const root = document.documentElement;
  const KEY = "uniquenot.kagit.";
  const get = (k, def) => { try { return localStorage.getItem(KEY+k) || def } catch { return def } };
  const save = (k,v) => { try {localStorage.setItem(KEY+k,v)} catch {} };
  function apply(name) {
    root.dataset.paper=name;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',name==="night"?"#191f1e":"#ffffff");
  }
  apply(get("tema","day"));
  win.UniPaper = ({React, Options, Exam, count, colors})=>{
    const el=React.createElement;
    const box=(cls,...kids)=>el('div',{className:cls},...kids);
    const span=(cls,...kids)=>el('span',{className:cls},...kids);
    const label=(text, props)=>el("button",{type:"button",...props},text);
    function ink(viewBox, cls, paths, width=1.65){
      return el('svg',{viewBox,className:cls,'aria-hidden':true,fill:'none',stroke:'currentColor',strokeWidth:width,strokeLinecap:'round',strokeLinejoin:'round',focusable:'false'},
        ...paths.map((v,i)=>el('path',{key:i,...(typeof v==='string'?{d:v}:v)})));
    }
    const wash=(d,fill,opacity=1)=>({d,fill,stroke:"none",opacity});
    const fine=(d,w=.95)=>({d,strokeWidth:w});
    const icon=(d)=>ink("0 0 24 24","u-icon",[d],1.7);

    function Theme(){
      const [night,setNight]=React.useState(root.dataset.paper==="night");
      React.useEffect(()=>{let obs=new MutationObserver(()=>setNight(root.dataset.paper==="night"));obs.observe(root,{attributes:true,attributeFilter:["data-paper"]});return()=>obs.disconnect()},[]);
      let text=night?"Açık temaya geç":"Koyu temaya geç";
      return label(icon(night?"M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0":"M20.7 14A9 9 0 0 1 10 3.3 9.1 9.1 0 1 0 20.7 14Z"),{className:"ibtn u-theme",title:text,"aria-label":text,onClick:()=>{let v=night?'day':'night';apply(v);save('tema',v);setNight(!night)}});
    }
    function useSetting(k,allowed) {
      const [v,set]=React.useState(()=>{let a=get(k,'');return allowed.includes(a)?a:allowed[0]});
      return [v,n=>{save(k,n);set(n)}];
    }
    function Star({cls="u-rays"}){
      return ink("0 0 40 36",cls,["M6 22Q7 15 11 8M14 26Q20 17 29 12M19 32Q25 30 34 30"],3.4)
    }
    function Stack(){
      return ink("0 0 178 104","u-stack",[
        wash("M6 91Q44 83 113 84T165 92Q137 100 40 99T6 91Z","currentColor",.12),
        wash("M42 74L27 49Q34 34 44 53L46 70Q37 28 55 21Q66 35 49 69Q55 39 74 38Q72 62 50 73Z","#9bb49a"),
        "M46 73Q49 50 53 31M44 71Q46 44 27 45Q25 59 44 71M45 62Q40 28 55 21Q65 35 48 61M49 68Q57 41 74 38Q71 58 49 68M39 78L34 64",
        fine("M32 51L42 66M66 46L51 65M48 41L53 48M51 42L56 36"),
        wash("M34 74L123 68L140 84L41 92Q28 93 34 74Z","#fff9e9"),
        wash("M37 74L57 72L57 90L39 92Q29 90 37 74Z","#79a697"),
        "M137 86L40 93Q26 92 33 76L125 69M138 70Q132 78 139 85L44 90M138 69L36 77M49 77Q46 84 50 90M53 77Q50 83 54 89",
        fine("M68 81L128 75M87 84L132 80M64 87L104 84"),
        wash("M50 56L141 60Q150 61 144 74L49 69Q53 62 50 56Z","#fffaf0"),
        wash("M120 59L141 60Q151 63 144 74L119 73Z","#db9169"),
        "M46 54L143 59Q154 65 145 75L48 70M48 55Q54 62 48 70M51 57L134 61M48 68L138 73M126 61Q131 66 126 72M133 62Q136 67 133 72",
        fine("M59 62L116 65M54 65L88 67"),
        wash("M39 40L126 36L128 52L47 57Q34 55 39 40Z","#fff9ed"),
        wash("M38 41L58 39L60 55L43 56Q33 48 38 41Z","#e9b44b"),
        "M130 37Q124 45 130 52L43 57Q34 56 36 46Q36 40 43 40L131 35M43 42L128 37M57 41L58 54M62 41L64 54M47 55L128 50",
        fine("M70 45L116 42M88 48L126 46"),
        wash("M76 10Q94 6 114 10L111 32Q109 37 98 37L82 37Q75 28 76 10Z","#eeb368"),
        "M75 10Q91 5 114 9L112 28Q109 36 104 36L84 37Q76 35 75 10ZM114 13Q127 9 125 19T112 28M76 10Q89 14 113 10",
        fine("M83 15Q82 26 87 31M94 3Q90 0 94-4M102 4Q98 1 101-3M114 17Q124 12 121 19Q120 24 113 24"),
        wash("M91 18Q95 13 99 19Q107 14 103 22L99 27Z","#fff6dd"),
        "M19 15Q20 24 26 24Q20 26 19 33Q18 26 11 25Q18 23 19 15M145 28Q145 37 153 39Q146 39 144 47Q144 40 136 38Q143 37 145 28",
        fine("M161 52l3-6m-1 9 6-2M9 73h10m-5-5v10M67 13l2-5M62 15l-2-4M52 96l32-1m64-7 12-1")
      ],1.8)
    }
    const subjects={
      flask:[
        wash("M48 57Q56 65 71 57L85 81Q88 88 81 89L36 89Q28 87 34 80Z","currentColor",.14),
        "M48 20Q42 15 49 13L71 12Q77 12 74 18L70 19L70 44L91 80Q97 91 86 94L34 95Q21 95 28 81L50 43L50 20ZM49 19L70 18",
        "M40 64Q49 55 61 60Q70 64 78 56M51 53L56 45L56 26M34 82L41 71M34 87L38 89L75 89",
        "M62 31h7m-5 7h6m-9 7 8-1M48 73a4 4 0 1 0 .1 0M64 79a2 2 0 1 1 .1 0M67 66a3 3 0 1 0 .1 0",
        "M78 43Q80 27 99 26Q99 40 82 44M83 51Q94 42 106 48Q98 59 86 55M84 63Q80 47 93 32",
        fine("M81 43L92 37M85 53L99 50M40 97L84 97M75 68L82 82M59 24L59 32M37 83l4-7M38 88l3-4M41 88l3-4M44 88l2-3M26 94l-5 2M22 96L90 97"),
        "M30 30Q29 39 23 40Q30 41 30 49Q31 41 37 40Q31 39 30 30M84 13l5-5M90 18l6-2M18 62l5 4M22 58l3 4"
      ],
      apple:[
        wash("M55 35C13 6 4 76 35 92Q42 98 57 92Q85 99 91 66Q99 16 55 35","currentColor",.09),
        "M57 36C28 18 13 40 21 66Q32 101 51 93Q56 91 60 92Q78 99 88 76C108 35 79 20 57 36ZM46 37Q60 43 68 36M57 39Q55 21 43 14L47 10Q59 18 58 38",
        "M57 29Q62 5 90 10Q79 28 57 29M58 27L81 14M36 40Q26 46 29 57M30 63L32 68",
        wash("M57 68Q82 65 100 51C113 102 62 111 57 68Z","var(--paper-tint)"),
        "M54 68Q84 66 101 49C117 101 64 114 54 68ZM54 68C65 96 104 88 101 49M74 72Q80 67 80 75Q75 78 74 72M85 69L89 64",
        fine("M60 25L69 23M65 21L65 18M71 19L79 19M37 91l4-6M41 92l3-6M45 91l3-5M49 90l2-4M28 96L60 96M48 99L92 98M103 70L97 81M94 84l-4 3"),
        "M24 14Q23 22 17 23Q24 24 24 30Q25 24 31 23Q25 23 24 14M98 23l4-5M101 28l6-1"
      ],
      plant:[
        "M37 100Q62 55 75 27M52 73Q66 54 91 45M62 53Q46 43 44 27M48 81L29 61",
        wash("M67 44Q56 17 85 6Q91 29 67 44M55 69Q82 69 102 34Q64 39 55 69M52 70Q24 60 32 25Q56 37 52 70","currentColor",.13),
        "M67 44Q56 17 85 6Q92 29 67 44ZM55 69Q82 69 102 34Q65 39 55 69ZM51 68Q24 60 32 25Q56 37 51 68ZM40 91Q21 87 14 64Q34 65 40 91M45 88Q62 70 90 77Q70 99 45 88",
        "M66 42L81 14M49 65L36 35M40 90L22 71M46 87L82 79M43 27Q28 13 46 8Q61 14 43 27ZM38 11Q42 27 52 11",
        fine("M73 30L70 22M76 25L82 22M68 55L76 47M73 54L87 51M65 60L80 58M57 85L74 86M66 82L70 79M32 54L43 52M44 52L47 42M41 47L35 44M27 77L20 75M39 99L67 97M32 99L25 98"),
        "M101 66h10M106 61v10M17 33Q16 40 11 41Q17 42 17 48Q18 42 24 41Q17 40 17 33"
      ],
      pills:[
        wash("M29 52L55 72L40 90Q25 101 16 84Q11 75 29 52M68 46L88 23Q98 12 108 25Q115 38 89 58Z","currentColor",.15),
        "M18 67L52 24C67 7 92 28 76 46L42 88C26 106 2 84 18 67ZM34 47Q51 43 59 68M28 54Q43 52 54 73M44 43L59 25M20 74L29 62",
        "M62 73C62 52 105 49 105 70V78C104 101 64 102 62 81ZM62 70C64 88 106 87 105 67M73 61L94 81M77 59L97 78",
        fine("M19 86l7 4M22 83l9 7M26 82l8 7M31 83l5 4M89 84l-1 9M93 84l-1 8M97 82l-1 8M101 79l-1 8M16 96L48 96M57 99L97 98M69 22l4 5M72 21l4 5"),
        "M28 17Q28 25 20 26Q28 27 28 36Q29 27 36 26Q29 25 28 17M91 32L101 27M94 39L105 40M48 13L44 8"
      ],
      atom:[
        "M19 29C41 1 121 55 104 77C82 103 2 52 19 29ZM16 73C4 48 91 4 103 31C116 58 29 100 16 73ZM58 7C86 6 89 97 61 99C31 100 33 9 58 7Z",
        wash("M67 55a8 8 0 1 1-16 0a8 8 0 1 1 16 0M21 34a5 5 0 1 1-10 0a5 5 0 1 1 10 0M98 55a5 5 0 1 1-10 0a5 5 0 1 1 10 0","currentColor"),
        "M90 8v10M85 13h10M27 86v10M22 91h10M39 14l-4-5M100 88l3 4",
        fine("M47 101L78 101M22 85l10-1M29 30Q45 18 86 49")
      ],
      pen:[
        wash("M22 79L78 12Q89 9 98 25L42 88L15 97Z","currentColor",.14),
        "M24 72L78 12Q87 7 99 25L45 87L15 97L24 72ZM24 72Q31 70 33 78Q40 76 40 83L45 87M19 87L25 93M71 21Q82 21 92 33M67 25Q78 25 88 37M34 75L73 29M41 81L81 34M52 89Q65 74 90 79T85 94T104 94",
        fine("M20 92l4-3M24 89l-4 4M28 69L65 28M80 16l3 4M84 16l3 6M88 18l3 7M17 100L51 98"),
        "M32 22Q32 33 23 34Q32 35 32 45Q33 35 42 34Q33 33 32 22M90 56V68M84 62H96M48 17l3-5M53 22l7-2"
      ]
    };
    const themes={indigo:["#b6ccbf","#203e35","#3d6659"],sky:["#b6d0df","#193b51","#426682"],emerald:["#c0cf9f","#304124","#586f3f"],amber:["#edbe91","#573420","#9f5531"],violet:["#cfc3e2","#403458","#6e5988"],rose:["#e6ada7","#592d30","#984f51"]};
    function palette(c){const [tint,ink,strap]=themes[c.color]||themes.indigo;return {"--paper-tint":tint,"--paper-ink":ink,"--strap":strap,"--c":colors[c.color]}}

    // Kalın kontur ve küçük taramalar farklı kapak boyutlarında aynı çizim dilini korur.
    const sketch=(path,details="",shadow="")=>[
      ...(shadow?[wash(shadow,"currentColor",.12)]:[]),path,fine(details,1.18)
    ];
    Object.assign(subjects,{
      book:sketch(
        "M60 33Q38 18 16 24L14 78Q37 71 59 87Q80 70 105 77L102 23Q79 18 60 33ZM60 33L59 87M15 30L9 31L7 85Q36 79 59 93Q78 80 113 84L110 30L103 29M78 23L88 21L89 52L84 47L78 53ZM28 8l5 8M43 5l2 9M56 10l-2 7",
        "M25 38Q40 37 52 44M25 47Q41 45 51 53M24 56Q40 54 50 62M24 65Q38 64 44 67M68 61Q80 54 96 56M68 69Q82 62 96 64M18 82Q41 80 53 88M70 89Q89 81 104 82","M78 23L88 21L89 52L84 47L78 53Z"),
      work:sketch(
        "M16 31L103 28Q110 29 110 37L108 85Q108 92 99 92L20 94Q12 94 12 87L10 41Q10 32 16 31ZM41 30V22Q41 15 49 15L70 14Q79 14 79 21V29M48 30L48 23Q48 21 53 21H72V29M11 48Q32 59 53 59M67 59Q97 56 110 46M53 54L67 54L67 68L53 69ZM58 60L63 60M26 56L26 92M94 54L94 92",
        "M16 58L17 86L23 88M17 41L17 46M31 60L32 86M89 60V87M34 88L86 87M26 36L86 34M97 91l8-7M102 89l4-5M19 98L91 96","M11 48Q57 72 110 46L108 89L14 92Z"),
      chat:sketch(
        "M19 63Q3 50 14 31Q25 10 58 17Q86 24 82 45Q78 69 41 68L20 80L24 65ZM82 37Q109 41 108 65Q106 76 95 83L99 96L80 86Q54 88 44 69M29 39a2 2 0 1 0 4 0a2 2 0 1 0-4 0M45 39a2 2 0 1 0 4 0a2 2 0 1 0-4 0M61 39a2 2 0 1 0 4 0a2 2 0 1 0-4 0M95 16l6-7M99 25l10-4",
        "M17 44Q19 25 36 23M58 77Q82 79 100 67M69 71Q89 72 100 62M86 76l12-6M80 64l16-4M87 56l9-2","M82 37C106 39 118 69 95 83L99 96L80 86Q54 88 44 69Q80 66 82 37"),
      globe:sketch(
        "M95 47C96 94 25 97 24 49C22 3 93 0 95 47ZM58 13Q19 49 58 83Q99 45 58 13ZM25 47L94 47M31 28Q58 40 89 27M30 67Q60 55 90 66M91 14Q124 50 88 81Q51 108 24 79M62 91V99M42 100L81 99M12 20Q18 20 19 12Q19 20 26 20Q19 21 19 28Q19 21 12 20Z",
        "M59 15L58 82M89 52Q87 68 72 75M91 19L96 13M24 79L19 84M52 103L86 102","M25 47Q24 87 58 83Q40 65 42 47Z"),
      chart:sketch(
        "M14 87L108 85M23 85L22 59L37 58L38 85M48 84L47 48L62 48L63 85M75 85L73 35L89 35L90 85M12 45L43 25L61 35L97 10M79 11L98 9L96 26M98 52L108 51M102 46L103 57",
        "M25 67L34 61M25 73L34 67M26 79L34 73M26 83L35 77M51 60L59 53M51 66L59 59M51 72L59 65M51 78L59 71M51 83L60 77M78 40L79 78M83 40L84 78M20 93L99 91",
        "M74 35H89L90 85H75Z"),
      music:sketch(
        "M40 73L38 28L92 14L94 69C97 86 67 88 68 76Q68 65 88 65L87 34L44 45L46 80C47 96 12 101 15 85Q18 73 40 73ZM39 40L92 26M18 39L29 39M24 33V45M99 48L108 42M100 56L111 56",
        "M44 32L86 21M45 35L78 27M19 89Q23 81 36 81M73 78Q80 72 88 72M51 55L68 50M53 61L62 58",
        "M38 28L92 14L92 26L39 40ZM40 73C10 72 4 102 32 94Q50 89 45 73ZM88 65C64 64 57 88 84 83Q98 81 94 64Z"),
      code:sketch(
        "M21 72L19 24Q19 17 25 17L95 16Q101 16 101 24L100 71M10 73L110 71L105 83Q104 87 96 87L22 89Q15 89 13 83ZM50 73L52 78L70 78L72 72M43 36L30 46L44 55M76 35L89 45L76 54M66 29L54 61",
        "M26 23L95 22L94 65L26 66ZM18 83L100 82M33 95L94 93M11 18L6 11M16 9L14 4M105 43L114 38",
        "M10 73L110 71L105 86L22 89Q15 89 13 83Z"),
      palette:sketch(
        "M69 13Q30 3 15 39Q-1 80 40 94Q71 105 76 86Q79 77 71 72Q61 64 74 61Q101 62 101 43Q100 34 94 28M44 25a6 6 0 1 0 1 0M28 43a6 6 0 1 0 1 0M32 65a6 6 0 1 0 1 0M53 79a5 5 0 1 0 1 0M59 52L100 9Q109 4 104 14L68 61M72 39L80 46M68 61Q69 77 44 72Q51 69 50 60Q50 50 59 52ZM59 52L68 61",
        "M18 62Q23 81 40 87M46 93L55 93M53 69Q63 69 65 62M59 65l4-5M63 50l10-9M66 53l10-9M91 24L100 14","M59 52L100 9Q109 4 104 14L68 61Q69 77 44 72Q51 69 50 60Q50 50 59 52Z"),
      idea:sketch(
        "M47 70Q48 63 37 52C13 9 97-2 86 45Q84 51 74 61L72 71ZM47 76L72 75L70 86L50 87ZM55 92Q61 99 67 92M56 69L51 43Q59 52 67 42L64 68M17 24L9 19M16 42L6 43M24 59L14 66M98 24L106 18M100 41L111 40M96 59L106 67M43 10L39 4M78 9L82 3",
        "M40 40Q39 27 53 23M48 82L71 78M56 85L69 82M76 42Q75 50 67 57","M47 70Q48 63 37 52C13 9 97-2 86 45Q84 51 74 61L72 71Z"),
      camera:sketch(
        "M17 30L37 30L44 19L72 18L80 29L103 28Q110 28 110 36L109 81Q109 89 100 89L18 91Q10 91 10 84L9 38Q9 30 17 30ZM22 29V24H32V29M82 59C82 90 35 92 35 60S82 27 82 59ZM74 59C74 80 43 80 43 60S74 37 74 59ZM88 37H101V45H88ZM90 19L95 9M99 23L108 18",
        "M48 58Q49 49 57 49M13 44L33 44M86 76L105 75M16 82L39 82M21 51L21 74M25 52L25 74M30 96L89 95",
        "M10 45L36 45L31 61L37 76L10 78ZM83 48L109 47L109 74L84 74Z"),
      law:sketch(
        "M58 18L60 91M29 91L90 90M19 31Q43 30 59 23Q77 30 101 28M26 31L10 63L43 62L26 31ZM92 29L75 61L110 60L92 29ZM10 63Q25 87 43 62M75 61Q92 87 110 60M58 6a5 5 0 1 0 1 0M46 89L52 82L69 82L76 90",
        "M23 96L94 94M16 66L37 66M82 64L104 64M64 35L65 78M26 37L26 56M92 36L92 55",
        "M10 63Q25 87 43 62M75 61Q92 87 110 60"),
      plane:sketch(
        "M10 42L108 13L78 92L55 63L40 79L38 54ZM38 54L107 14L49 58L78 92M49 58L40 79M10 92Q26 96 30 80M13 67L19 66M17 62V71",
        "M36 49L87 22M55 57L87 32M46 58L41 72M76 81L93 44M69 95L78 99M7 84Q14 87 21 82",
        "M38 54L107 14L49 58L40 79Z"),
      coffee:sketch(
        "M18 37Q25 29 83 33Q90 34 87 39Q55 46 18 37ZM18 37Q21 76 38 81L68 81Q84 74 87 39M87 42Q114 34 106 56Q100 68 79 69M83 61Q102 58 100 49Q99 45 86 48M30 76C-14 82 13 94 54 94S116 77 76 77M40 24Q29 15 41 7M55 24Q43 15 56 4M70 24Q61 17 68 11",
        "M28 48L32 63L38 72M22 84Q51 95 90 83M30 37L83 37M44 57Q48 49 54 57Q63 49 63 59Q60 65 54 68L44 57Z",
        "M44 57Q48 49 54 57Q63 49 63 59Q60 65 54 68L44 57Z"),
      target:sketch(
        "M79 21C41-4 1 36 19 72S105 99 93 41M68 33C44 21 19 48 36 71S87 77 80 49M63 48a11 11 0 1 0 4 7M56 56L97 14M79 32L80 18L96 4L96 17L110 17L94 32ZM49 99H89",
        "M23 65Q29 81 49 87M37 42Q42 34 49 34M86 25L89 14M91 26L98 24M42 90L62 92",
        "M79 32L80 18L96 4L96 17L110 17L94 32Z"),
      maths:sketch(
        "M11 83L62 18L65 85ZM28 76L55 44L56 76ZM85 13L100 18L79 86L67 96L68 80ZM69 81L79 85M81 26L96 31M12 26H32M22 16V36M98 72L111 85M111 72L98 85",
        "M18 75l5 4M23 68l4 3M28 62l5 4M33 56l4 3M38 50l6 4M43 44l4 3M48 38l5 3M53 32l4 3M75 79L88 32M14 91L53 92",
        "M11 83L62 18L65 85ZM85 13L100 18L79 86L67 96L68 80Z"),
      building:sketch(
        "M12 35L59 9L109 34L12 35ZM17 41L103 40M22 42L23 79L33 79L32 42M43 42L44 79H54L53 42M65 42L66 79H76L75 42M87 42V79H98L97 42M17 80L102 79L106 87H13ZM8 94L112 93M59 19a5 5 0 1 0 1 0",
        "M30 30L49 20M70 20L92 30M27 47V74M48 47V74M70 47V74M92 47V74M19 98L80 98","M12 35L59 9L109 34L12 35ZM17 80L102 79L106 87H13Z"),
      heart:sketch(
        "M60 91C-25 43 25-11 59 30C91-12 147 41 60 91ZM5 57L38 57L47 44L55 69L64 35L73 58L82 52L87 57L115 57",
        "M23 42Q23 26 39 26M40 71L55 83M33 74L47 84M83 77L66 90M51 97L72 96","M60 91C-25 43 25-11 59 30C91-12 147 41 60 91Z"),
      calendar:sketch(
        "M14 27Q13 20 20 20L99 18Q105 18 105 25L104 89Q104 95 98 95L20 96Q14 96 14 89ZM15 40L104 39M32 11Q36 5 39 11L39 28Q36 35 32 28ZM78 10Q82 4 85 10L85 28Q82 34 78 28ZM39 66L52 78L80 51",
        "M23 46V82M96 46V88M27 89H80M29 61H25M88 62H94M27 76H31M88 76H94M42 99L100 98",
        "M14 27Q13 20 20 20L99 18Q105 18 105 25L104 39L15 40Z"),
      flag:sketch("M8 90L36 52L50 67L74 32L111 92ZM74 32L74 6L101 14L74 22M35 88L51 66M58 56L70 55L76 63L82 54L91 61M20 96L101 97M27 21L27 37M19 29H35","M81 51L100 87M37 62L22 83M58 84L69 66M44 84L61 61","M74 32L111 92L92 90ZM74 6L101 14L74 22Z"),
      compass:sketch("M60 17C115 16 114 96 61 96S6 18 60 17ZM60 6a6 6 0 1 0 1 0M36 81L51 48L84 31L69 64ZM51 48L69 64M60 25V32M60 82V88M29 56H36M84 56H91","M27 68Q35 88 56 90M66 22Q80 24 86 32M55 53L73 41M61 58L45 72M32 101L85 101","M36 81L51 48L69 64Z"),
      star:sketch("M60 8L75 39L109 43L84 67L90 99L59 83L29 99L35 65L11 41L45 39ZM16 13L27 25M96 14L89 26M8 77L18 73M101 74L113 78","M58 24L48 46L28 47M83 88L78 68M77 85L74 75M71 82L70 78M40 84L55 77","M60 8L75 39L109 43L84 67L90 99L59 83L29 99L35 65L11 41L45 39Z"),
      film:sketch("M15 42L103 42V91L16 93ZM15 42L10 24L97 7L101 25ZM50 54L76 68L50 82ZM26 21L40 37M48 16L62 32M70 12L84 28","M21 49L22 85L93 84M19 26L26 35M25 25L32 34M38 23L45 32M45 21L52 31M62 18L69 27M88 13L95 22M30 98H93","M50 54L76 68L50 82Z"),
      folder:sketch("M17 87L10 24Q10 17 18 17L44 16L55 29L97 28Q103 28 102 36V42M17 87L29 44L112 42L99 90L17 91ZM25 44L23 36L92 34M41 58H69M39 65H54","M23 85L34 50M90 84L99 55M28 95H92M28 22H42","M17 87L29 44L112 42L99 90L17 91Z"),
      trophy:sketch("M32 16L87 15Q85 60 60 70Q34 65 32 16ZM32 25L14 24Q10 53 44 55M87 24H105Q107 49 76 55M55 69L54 82L39 86V94L80 93V85L65 82L64 69M59 27L63 36L73 37L66 44L67 53L59 48L51 53L53 43L45 36L55 36Z","M38 24Q38 41 43 48M44 89H74M27 99L93 98M23 10l-6-6M98 10l5-6","M59 27L63 36L73 37L66 44L67 53L59 48L51 53L53 43L45 36L55 36Z"),
      cloud:sketch("M24 68C-3 63 4 34 26 36C29 6 73 1 81 34C113 22 129 67 93 69ZM37 78L31 91M57 79L49 98M78 79L72 92M96 9V24M89 16H104","M14 52Q16 42 26 43M36 33Q42 19 55 19M82 63L99 61M22 63L43 63","M24 68C-3 63 4 34 26 36C29 6 73 1 81 34C113 22 129 67 93 69Z")
    });

    const styles={linen:"Klasik",coil:"Spiral",cosmos:"Gece",check:"Kareli",botanic:"Bahçe",forms:"Geometrik",hills:"Ufuk",label:"Etiketli"};
    const names={book:"Kitap",pen:"Kalem",work:"İş",chat:"Sohbet",idea:"Fikir",target:"Hedef",folder:"Klasör",chart:"Grafik",calendar:"Takvim",coffee:"Kahve",code:"Kod",globe:"Dünya",compass:"Pusula",plane:"Uçak",flag:"Dağ",star:"Yıldız",cloud:"Bulut",heart:"Kalp",music:"Müzik",camera:"Fotoğraf",film:"Sinema",palette:"Palet",trophy:"Kupa",building:"Mimari",law:"Adalet",maths:"Geometri",atom:"Atom",plant:"Bitki",apple:"Elma",flask:"Deney",pills:"İlaç"};
    const colorsTR={indigo:"Adaçayı",sky:"Gök mavisi",emerald:"Fıstık",amber:"Kayısı",violet:"Lavanta",rose:"Mercan",navy:"Lacivert",sand:"Kum",teal:"Turkuaz",slate:"Grafit",lemon:"Limon",berry:"Böğürtlen"};
    Object.assign(themes,{navy:["#b2c4dc","#172741","#263e68"],sand:["#e4cfac","#4b3929","#8e674b"],teal:["#99d5ce","#103e40","#206965"],slate:["#c4cbd0","#242b35","#46515d"],lemon:["#f6da90","#503916","#946420"],berry:["#e7bed2","#532541","#893d68"]});
    const rules=[
      [/astronomi|gökbilim|uzay|yıldız|astrolo|astronomy|space/,"star"],[/kahve|coffee|mola/,"coffee"],
      [/toplant|görüşme|meeting|ekip|iletişim|mülakat|team|conversation|dil|[iı]ngiliz|fransız|almanca|spanish|english/,"chat"],
      [/bütçe|finans|ekonomi|hesap|yatırım|muhasebe|budget|satış|veri|istatistik|pazarlama|report|finance|data/,"chart"],
      [/proje|project|dosya|ürün/,"folder"],[/kariyer|ofis|çalışma|meslek|şirket|(?:^|\s)[iı]ş(?:$|\s)|work|business|office/,"work"],
      [/piyano|müzik|şarkı|music|gitar/,"music"],[/sinema|video|film/,"film"],[/foto|photo|kamera/,"camera"],
      [/fik[iı]r|fikir|yaratıcı|beyin|ideas?|ilham/,"idea"],[/hedef|goal|strateji/,"target"],
      [/tatil|seyahat|travel|gezi|rota/,"plane"],[/spor|fitness|antrenman|sport/,"trophy"],
      [/takvim|plan|ajanda|calendar|yapılacak|hafta/,"calendar"],[/günlük|kişisel|journal|diary|daily/,"pen"],
      [/code|yazılım|mühendis|bilgisayar|programlama|coding|javascript|python|teknoloji/,"code"],
      [/coğraf|dünya|uluslar|geography|world/,"globe"],[/mimari|tarih|history|architecture|arkeoloji/,"building"],
      [/tasarım|grafik|resim|sanat|design|çizim|eskiz|art\b/,"palette"],[/hukuk|adalet|law|siyaset/,"law"],
      [/matematik|math|geometri|cebir/,"maths"],[/fizik|physics|bilim|fen /,"atom"],
      [/gıda|besin|gastro|mutfak|tarif|food|recipe/,"apple"],[/botan|bitki|farmakog|biyo|doğa|ekolo|plant|biology/,"plant"],
      [/farmako|ilaç|eczac|pharmac/,"pills"],[/tıp|sağlık|anatomi|psikoloji|health|medical/,"heart"],
      [/kimya|toksik|labora|chemistry/,"flask"],[/edebiyat|türkçe|kitap|okuma|reading|literature/,"book"]
    ];
    function chooseIcon(c) {
      if (c.coverIcon==="none")return "none";
      if(Object.hasOwn(names,c.coverIcon))return c.coverIcon;
      const title=(c.name||"").toLocaleLowerCase("tr").replaceAll("ı̇","i");
      return rules.find(([r])=>r.test(title))?.[1]||'book'
    }
    function Drawing({kind}){return kind==="none"?null:ink("0 0 120 108","u-art",subjects[kind],2.05)}
    function treatment(c) {
      if(Object.hasOwn(styles,c.coverStyle)) return c.coverStyle;
      return ({amber:"coil",violet:"cosmos",emerald:"botanic",sky:"check",rose:"forms",teal:"hills",sand:"label",slate:"label",navy:"cosmos",lemon:"coil",berry:"forms"})[c.color]||"linen";
    }
    function Decoration({type}){
      if(type==="cosmos"){
        const sparks=Array.from({length:47},(_,i)=>{
          const x=4+(i*113+43*i*i)%232,y=3+(i*57+23*i*i)%272;
          if(y>85&&y<217&&x>35&&x<210)return null;
          return el("circle",{cx:x,cy:y,key:i,r:i%3===0?1.6:.94,fill:"currentColor",opacity:.42+i%5*.11})
        });
        return el('svg',{className:"u-deco",viewBox:"0 0 240 280",preserveAspectRatio:"none",fill:"none"},
          ...sparks,el("path",{stroke:"currentColor",strokeWidth:.8,opacity:.55,d:"M24 94L47 54L80 66L123 22L169 43L193 81 M26 220L57 257L94 230M143 264L174 245L218 253M32 221Q115 282 204 208M41 210Q130 268 199 211"}),
          ...[[47,54],[80,66],[123,22],[169,43],[193,81],[57,257],[94,230],[174,245],[218,253]].map(([x,y],k)=>el("path",{key:'s'+k,fill:'currentColor',transform:'translate('+x+' '+y+')',d:'M0 -6Q.6 0 5 0Q0 0 0 6Q-.5 0-5 0Q0 0 0-6'})))
      }
      if(type==="hills")return ink("0 0 240 280","u-deco",[
        wash("M185 196a24 24 0 1 1 .1 0","#ffe9aa"),
        wash("M0 179Q46 134 97 186T211 177L240 147V280H0Z","var(--strap)",.4),
        wash("M0 200Q69 240 133 198T240 191V282H0Z","var(--strap)",.8),
        wash("M0 218Q62 190 124 227T240 216V282H0Z","var(--paper-ink)",.94),
        {d:"M0 235Q69 202 127 243T240 238M0 242Q62 213 121 249T240 245M0 252Q56 219 115 255T240 253",stroke:"#f6f3da",opacity:.52,strokeWidth:1.1},
        {d:"M142 167q5-1 8 3q1-5 6-6M160 151q5-1 8 3q1-5 7-6",stroke:"currentColor",strokeWidth:1.4}
      ]);
      if(type==="forms")return ink("0 0 240 280","u-deco",[
        wash("M0 0H90Q90 88 0 88Z","var(--strap)"),wash("M90 0L205 0L90 89Z","#fff4d9"),
        wash("M240 0V123A62 62 0 0 1 240 0Z","#dc8255"),wash("M0 215H60V280H0Z","#fff4d9"),
        wash("M55 280A67 67 0 0 1 189 280Z","var(--strap)"),wash("M169 280L240 183V280Z","#f3be52"),
        ...[0,1,2,3,4].map(i=>({d:"M"+(12+i*9)+" 181v97",stroke:"var(--paper-ink)",strokeWidth:2.3})),
        wash("M181 192a15 15 0 1 0 .01 0Z","var(--paper-ink)")
      ]);
      if(type==="botanic"){
        return el("svg",{className:"u-deco",viewBox:"0 0 240 280",preserveAspectRatio:"none"},
        ...["translate(7 278) rotate(-16)","translate(239 275) scale(-1 1) rotate(-16)","translate(229 -8) rotate(170)","translate(15 1) scale(1 -1) rotate(-4)"].map((transform,i)=>el('g',{transform,key:i,fill:"var(--strap)",stroke:"var(--strap)",opacity:i<2?.85:.62},
          el("path",{d:"M3 12 Q23 -17 63 -40 M17 -7 Q8 -66 17 -100",fill:"none",strokeWidth:1.6}),
          ...["M27 -15Q36 -48 48 -46Q49 -25 27 -15","M42 -25Q71 -28 75 -15Q53 -11 42 -25","M50 -32Q61 -64 82 -57Q75 -41 50 -32","M19 -5Q37 -12 46 -2Q35 8 19 -5","M14 -25Q37 -39 29 -66Q13 -53 14 -25","M13 -48Q-9 -53 0 -82Q12 -69 13 -48","M15 -85Q10 -107 26 -123Q34 -100 15 -85"].map((d,k)=>el("path",{d,key:k,opacity:k%2?.58:1})),
          el('path',{d:'M51 -32L72 -52M27 -15L45 -40M15 -26L27 -57M15 -85L23 -113M44 -24L68 -18',fill:'none',stroke:'var(--paper-tint)',strokeWidth:1.4})
        )))
      }
      return null
    }
    function Cover({c,number=1,small=false}){
      const style=treatment(c),kind=chooseIcon(c),title=c.name.trim()||"Defterim";
      const len=Math.max(title.length/2,...title.split(/\s+/).map(t=>t.length));
      return el('span',{className:'u-book u-'+style+(small?' u-tiny':'')+(kind==='none'?' u-plain':''),"aria-hidden":true,style:{"--letter":Math.max(5.3,Math.min(10.5,126/(len+1)))+"cqw"}},
        span("u-paper"),span("u-decor",el(Decoration,{type:style})),span("u-binding"),span("u-strap"),span("u-tag"),
        style==="coil"&&span("u-rings",...Array.from({length:12},(_,k)=>el("i",{key:k}))),
        span("u-inside",el(Drawing,{kind}),span("u-name",title),span("u-line")),
        span("u-code",String(number).padStart(2,"0")))
    }
    function Course({course:c,order,open,edit,remove}) {
      return el("article",{className:"fcard u-course",style:{...palette(c),animationDelay:Math.min(300,order*35)+"ms"}},
        label([el(Cover,{key:"cover",c,number:order+1}),
          el("span",{key:"info",className:"u-details"},span("u-list-title",c.name),span("u-count",c.topics.length+" konu",span("u-dot","·"),count(c)+" çıktı"),el(Exam,{c}))
        ],{className:"u-open",onClick:open,title:c.name,"aria-label":c.name+", "+c.topics.length+" konu, "+count(c)+" çıktı"}),
        el(Options,{label:c.name+" işlemleri",items:[{label:"Düzenle",icon:edit.icon,onClick:edit.action},{label:"Defteri sil",icon:remove.icon,onClick:remove.action,danger:true}]})
      )
    }
    function Designer({name,color,setColor,choice,onChoose}){
      const c={name,color,...choice},style=treatment(c),current=c.coverIcon||'auto';
      const pick=(v)=>onChoose(old=>({...old,coverStyle:style,...v}));
      const btn=(key,word,on,fn,inside,cls)=>label(inside,{key,title:word,"aria-label":word,"aria-pressed":on,className:cls,onClick:fn});
      const group=(title,tag,content)=>box("u-group",el("div",{className:"u-gtitle"},el("b",null,title),el("small",null,tag)),content);
      return el('div',{className:"u-designer",style:palette(c)},
        box("u-sample",box("u-scale",el(Cover,{c}))),
        box("u-pickers",
         group("Kapak tarzı",null,box("u-style-grid",...Object.entries(styles).map(([id,word])=>
           btn(id,word,style===id,()=>pick({coverStyle:id}),[el('span',{key:'mini',className:'u-style-icon'},el(Cover,{c:{...c,coverStyle:id},small:true})),el("span",{key:'word'},word)],"u-design-choice")))),
         group("Renk",colorsTR[color],box("u-color-grid",...Object.entries(colorsTR).map(([k,word])=>
           btn(k,word,k===color,()=>{pick({});setColor(k)},el("i",{style:{background:themes[k][0]}},k===color&&icon("M5 12l5 5L20 6")),"u-swatch")))),
         group("Simge",current==="auto"?"Otomatik · "+names[chooseIcon(c)]:current==="none"?"Simgesiz":names[current],
           box("u-icon-grid",...Object.entries({auto:"Otomatik",none:"Simgesiz",...names}).map(([k,word])=>
             btn(k,word,current===k,()=>pick({coverIcon:k}),k==="auto"?icon("M9 5q0 6-6 7 6 1 6 7 1-6 6-7-5-1-6-7M18 2v6m-3-3h6M18 15v6m-3-3h6"):k==="none"?icon("M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M6 6l12 12"):el(Drawing,{kind:k}),"u-symbol"))))
        )
      )
    }
    function Zoom({scroll}){
      const [large,set]=React.useState(false);
      const title=large?"Sayfayı sığdır":"Notu büyüt";
      return label(icon("M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5M7 10h7"+(large?"":"M10.5 6.5v7")),{
        title,"aria-label":title,"aria-pressed":large,className:"u-lens",
        onClick:()=>{const area=scroll.current;if(!area)return;
          const y=area.scrollTop/Math.max(1,area.scrollHeight);
          area.classList.toggle("u-enlarged",!large);set(!large);
          area.scrollTo(0,y*area.scrollHeight);
        }
      })
    }
    return {Theme,changeTheme:v=>{apply(v);save("tema",v)},useSetting,Star,Course,Designer,Stack,Zoom,treatment,chooseIcon,Drawing}
  }
})(window);
