import { type ChangeEvent, useEffect, useMemo, useState } from "react";

type Tab = "Dashboard" | "Etsy" | "Adobe Stock" | "Creative Market" | "Pinterest" | "Settings";
type YesNo = "Yes" | "No";

type BasicListingInfo = {
  title: string;
  description: string;
  price: string;
  quantity: string;
  productType: "Digital";
  renewalOption: "Manual" | "Automatic";
  whoMadeIt: "I did";
  whenMade: string;
  category: string;
};

type SeoInfo = {
  tags: string[];
  materials: string;
  occasion: string;
  holiday: string;
  primaryColor: string;
  secondaryColor: string;
  style: string;
};

type DeliveryInfo = {
  deliveryType: "PDF with Google Drive Link" | "ZIP File" | "Direct PNG Files";
  deliveryPdfName: string;
  zipFileName: string;
  googleDriveLink: string;
  downloadNote: string;
};

type ImageAsset = {
  id: string;
  name: string;
  previewUrl: string;
};

type ListingImages = {
  thumbnail: ImageAsset | null;
  images: ImageAsset[];
  imageNotes: string;
};

type ProductDetails = {
  pngCount: string;
  fileType: string;
  imageSize: string;
  dpi: string;
  transparentBackground: YesNo;
  theme: string;
  mainMotifs: string;
  colorPalette: string;
  artStyle: string;
  targetCustomer: string;
  usageExamples: string;
  commercialUseAllowed: YesNo;
  aiGenerated: YesNo;
  notes: string;
};

type GeneratedContent = {
  adobeTitle: string;
  adobeKeywords: string;
  creativeTitle: string;
  creativeDescription: string;
  creativeIncluded: string;
  creativeIdealFor: string;
  creativeLicense: string;
  creativeTags: string;
  pinterestTitle: string;
  pinterestDescription: string;
  pinIdeas: string;
  hashtags: string;
};

type Product = {
  id: string;
  basic: BasicListingInfo;
  seo: SeoInfo;
  delivery: DeliveryInfo;
  listingImages: ListingImages;
  details: ProductDetails;
  generated: GeneratedContent;
  createdAt: string;
  updatedAt: string;
};

const STORAGE_KEY = "clipart-publisher-pro-products-v2";

const sidebarTabs: Tab[] = ["Dashboard", "Etsy", "Adobe Stock", "Creative Market", "Pinterest", "Settings"];

const tabLabels: Record<Tab, string> = {
  Dashboard: "ダッシュボード",
  Etsy: "Etsy入力",
  "Adobe Stock": "Adobe Stock",
  "Creative Market": "Creative Market",
  Pinterest: "Pinterest",
  Settings: "設定"
};

const blankBasic: BasicListingInfo = {
  title: "",
  description: "",
  price: "",
  quantity: "999",
  productType: "Digital",
  renewalOption: "Manual",
  whoMadeIt: "I did",
  whenMade: "2020-2026",
  category: "Clipart / Digital / PNG"
};

const blankSeo: SeoInfo = {
  tags: [],
  materials: "",
  occasion: "",
  holiday: "",
  primaryColor: "",
  secondaryColor: "",
  style: ""
};

const blankDelivery: DeliveryInfo = {
  deliveryType: "PDF with Google Drive Link",
  deliveryPdfName: "",
  zipFileName: "",
  googleDriveLink: "",
  downloadNote: ""
};

const blankListingImages: ListingImages = {
  thumbnail: null,
  images: [],
  imageNotes: ""
};

const blankDetails: ProductDetails = {
  pngCount: "",
  fileType: "PNG",
  imageSize: "",
  dpi: "300 DPI",
  transparentBackground: "Yes",
  theme: "",
  mainMotifs: "",
  colorPalette: "",
  artStyle: "",
  targetCustomer: "",
  usageExamples: "",
  commercialUseAllowed: "Yes",
  aiGenerated: "No",
  notes: ""
};

const blankGenerated: GeneratedContent = {
  adobeTitle: "",
  adobeKeywords: "",
  creativeTitle: "",
  creativeDescription: "",
  creativeIncluded: "",
  creativeIdealFor: "",
  creativeLicense: "",
  creativeTags: "",
  pinterestTitle: "",
  pinterestDescription: "",
  pinIdeas: "",
  hashtags: ""
};

function cleanWords(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s,-]/g, " ")
    .split(/[\s,]+/)
    .map((word) => word.trim())
    .filter((word) => word.length > 2 && !["and", "the", "for", "with", "this", "that", "from", "into"].includes(word));
}

function cleanKeywordPhrase(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function titleCase(value: string) {
  return value
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

function uniqueList(items: string[]) {
  return Array.from(new Set(items.map((item) => item.trim()).filter(Boolean)));
}

function yesNoLabel(value: YesNo) {
  return value === "Yes" ? "はい" : "いいえ";
}

function renewalLabel(value: BasicListingInfo["renewalOption"]) {
  return value === "Manual" ? "手動" : "自動";
}

function deliveryLabel(value: DeliveryInfo["deliveryType"]) {
  if (value === "PDF with Google Drive Link") return "Google Driveリンク付きPDF";
  if (value === "ZIP File") return "ZIPファイル";
  return "PNGファイル直接納品";
}

function countKeywords(value: string) {
  return value
    .split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean).length;
}

function buildAdobeKeywords(basic: BasicListingInfo, seo: SeoInfo, details: ProductDetails) {
  const source = [
    basic.title,
    basic.description,
    seo.tags.join(", "),
    details.theme,
    details.mainMotifs,
    details.colorPalette,
    details.artStyle,
    details.usageExamples
  ].join(" ");
  const sourceLower = source.toLowerCase();
  const conditionalKeywords = [
    "halloween",
    "baby shower",
    "winter",
    "teddy bear",
    "coquette",
    "gothic",
    "floral",
    "invitation",
    "christmas",
    "easter",
    "wedding",
    "birthday",
    "ghost",
    "tea party",
    "pumpkin",
    "nursery",
    "botanical",
    "flower",
    "cute",
    "kawaii",
    "vintage",
    "pastel"
  ].filter((keyword) => sourceLower.includes(keyword));
  const importantKeywords = uniqueList([
    "clipart",
    "png",
    details.artStyle || seo.style,
    details.theme,
    details.mainMotifs,
    ...seo.tags,
    ...conditionalKeywords,
    "digital download",
    details.commercialUseAllowed === "Yes" ? "commercial use" : "",
    details.transparentBackground === "Yes" ? "transparent background" : ""
  ].map(cleanKeywordPhrase)).slice(0, 10);
  const supportingKeywords = uniqueList([
    details.colorPalette,
    seo.primaryColor,
    seo.secondaryColor,
    seo.occasion,
    seo.holiday,
    seo.materials,
    details.usageExamples,
    basic.category,
    ...cleanWords(source),
    "illustration",
    "design element",
    "digital art",
    "printable",
    "sticker",
    "sublimation",
    "scrapbook",
    "planner",
    "card making",
    "party decor",
    "transparent png"
  ].map(cleanKeywordPhrase));
  const keywords = uniqueList([...importantKeywords, ...supportingKeywords]).filter(Boolean);
  const minimumFallback = ["clipart", "png", "digital download", "transparent background", "illustration"];
  return uniqueList([...keywords, ...minimumFallback]).slice(0, 49);
}

function makeImageAsset(file: File): ImageAsset {
  return {
    id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
    name: file.name,
    previewUrl: URL.createObjectURL(file)
  };
}

function generateContent(basic: BasicListingInfo, seo: SeoInfo, delivery: DeliveryInfo, details: ProductDetails): GeneratedContent {
  const theme = details.theme || seo.holiday || seo.occasion || seo.tags[0] || "creative clipart";
  const motifs = details.mainMotifs || seo.tags.slice(0, 3).join(", ") || "clipart elements";
  const style = details.artStyle || seo.style || "digital illustration";
  const palette = details.colorPalette || [seo.primaryColor, seo.secondaryColor].filter(Boolean).join(", ");
  const pngCount = details.pngCount || "multiple";
  const adobeTitle = titleCase(`${theme} ${motifs} ${style} PNG Clipart`)
    .replace(/\s+/g, " ")
    .slice(0, 200);
  const adobeKeywords = buildAdobeKeywords(basic, seo, details);

  return {
    adobeTitle,
    adobeKeywords: adobeKeywords.join(", "),
    creativeTitle: titleCase(`${theme} Clipart Bundle for Designers`),
    creativeDescription: `Create polished digital products, invitations, printables, stickers, social graphics, and small business branding with this ${style} clipart set. Inspired by ${theme}, the collection features ${motifs}${palette ? ` in a ${palette} palette` : ""}. This description is generated from the Etsy draft source data and shaped for a designer-friendly product page.`,
    creativeIncluded: `${pngCount} ${details.fileType || "PNG"} files. ${details.transparentBackground === "Yes" ? "Transparent background included." : "Background is not transparent."} ${details.imageSize ? `${details.imageSize}.` : ""} ${details.dpi || "High-resolution files included."} Delivery setup: ${delivery.deliveryType}.`,
    creativeIdealFor:
      details.usageExamples ||
      "Invitations, greeting cards, sublimation designs, scrapbooking, wall art, stickers, planners, classroom resources, and social media graphics.",
    creativeLicense:
      details.commercialUseAllowed === "Yes"
        ? "Commercial use is allowed for finished end products. Do not resell, redistribute, or share the original files as standalone assets."
        : "Personal use only unless a separate commercial license is granted.",
    creativeTags: uniqueList([...seo.tags, theme, motifs, style, "clipart", "png", "digital download"]).join(", "),
    pinterestTitle: titleCase(`${theme} Clipart Ideas for Printables and Creative Projects`),
    pinterestDescription: `Discover ${theme} ${style} clipart featuring ${motifs}. Perfect for ${details.targetCustomer || "creative sellers, designers, teachers, and makers"} who need charming PNG graphics for printables, invitations, stickers, branding, and digital products.`,
    pinIdeas: [
      `${titleCase(theme)} Clipart Bundle for Creative Sellers`,
      `${titleCase(motifs)} PNG Graphics for Printables`,
      `${titleCase(style)} Clipart Ideas for Digital Products`,
      `${titleCase(theme)} Design Elements for Invitations`,
      `Cute ${titleCase(theme)} PNG Art for Stickers`,
      `${titleCase(palette || "Soft Color")} Clipart Inspiration`,
      `${titleCase(theme)} Graphics for Small Business Branding`,
      `Printable Project Ideas with ${titleCase(motifs)}`,
      `${titleCase(theme)} Digital Download Inspiration`,
      `Creative Market Ready ${titleCase(theme)} Clipart`
    ].join("\n"),
    hashtags: uniqueList([...cleanWords(theme), ...cleanWords(motifs), "clipart", "png", "digitaldownload", "printables", "etsyshop"])
      .slice(0, 12)
      .map((tag) => `#${tag.replace(/[^a-z0-9]/g, "")}`)
      .join(" ")
  };
}

function App() {
  const [activeTab, setActiveTab] = useState<Tab>("Dashboard");
  const [products, setProducts] = useState<Product[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [basic, setBasic] = useState<BasicListingInfo>(blankBasic);
  const [seo, setSeo] = useState<SeoInfo>(blankSeo);
  const [delivery, setDelivery] = useState<DeliveryInfo>(blankDelivery);
  const [listingImages, setListingImages] = useState<ListingImages>(blankListingImages);
  const [details, setDetails] = useState<ProductDetails>(blankDetails);
  const [generated, setGenerated] = useState<GeneratedContent>(blankGenerated);
  const [tagInput, setTagInput] = useState("");
  const [notice, setNotice] = useState("");
  const [copiedField, setCopiedField] = useState<"title" | "keywords" | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) setProducts(JSON.parse(saved));
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  }, [products]);

  const canGenerate = basic.title.trim().length > 0 && basic.description.trim().length > 0;

  const stats = useMemo(
    () => ({
      products: products.length,
      tags: products.reduce((sum, product) => sum + product.seo.tags.length, 0),
      images: products.reduce((sum, product) => sum + product.listingImages.images.length + (product.listingImages.thumbnail ? 1 : 0), 0)
    }),
    [products]
  );

  const draftPreview = useMemo(() => {
    return [
      `タイトル: ${basic.title || "-"}`,
      `説明文: ${basic.description || "-"}`,
      `価格: ${basic.price || "-"}`,
      `数量: ${basic.quantity || "-"}`,
      `商品タイプ: ${basic.productType}`,
      `更新方法: ${renewalLabel(basic.renewalOption)}`,
      `制作者: ${basic.whoMadeIt}`,
      `制作時期: ${basic.whenMade || "-"}`,
      `カテゴリ: ${basic.category || "-"}`,
      `タグ: ${seo.tags.length ? seo.tags.join(", ") : "-"}`,
      `素材: ${seo.materials || "-"}`,
      `用途・行事: ${seo.occasion || "-"}`,
      `ホリデー: ${seo.holiday || "-"}`,
      `カラー: ${[seo.primaryColor, seo.secondaryColor].filter(Boolean).join(", ") || "-"}`,
      `スタイル: ${seo.style || "-"}`,
      `納品タイプ: ${deliveryLabel(delivery.deliveryType)}`,
      `納品PDF: ${delivery.deliveryPdfName || "-"}`,
      `ZIPファイル: ${delivery.zipFileName || "-"}`,
      `Google Driveリンク: ${delivery.googleDriveLink || "-"}`,
      `ダウンロードメモ: ${delivery.downloadNote || "-"}`,
      `商品画像数: ${listingImages.images.length}`,
      `サムネイルファイル名: ${listingImages.thumbnail?.name || "-"}`,
      `PNG数: ${details.pngCount || "-"}`,
      `ファイル形式: ${details.fileType || "-"}`,
      `画像サイズ: ${details.imageSize || "-"}`,
      `DPI: ${details.dpi || "-"}`,
      `背景透過: ${yesNoLabel(details.transparentBackground)}`,
      `テーマ: ${details.theme || "-"}`,
      `主なモチーフ: ${details.mainMotifs || "-"}`,
      `カラーパレット: ${details.colorPalette || "-"}`,
      `アートスタイル: ${details.artStyle || "-"}`,
      `ターゲット顧客: ${details.targetCustomer || "-"}`,
      `使用例: ${details.usageExamples || "-"}`,
      `商用利用可: ${yesNoLabel(details.commercialUseAllowed)}`,
      `AI生成: ${yesNoLabel(details.aiGenerated)}`,
      `メモ: ${details.notes || "-"}`
    ].join("\n");
  }, [basic, seo, delivery, listingImages, details]);

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 1800);
  }

  function updateBasic<K extends keyof BasicListingInfo>(key: K, value: BasicListingInfo[K]) {
    setBasic({ ...basic, [key]: value });
  }

  function updateSeo<K extends keyof SeoInfo>(key: K, value: SeoInfo[K]) {
    setSeo({ ...seo, [key]: value });
  }

  function updateDelivery<K extends keyof DeliveryInfo>(key: K, value: DeliveryInfo[K]) {
    setDelivery({ ...delivery, [key]: value });
  }

  function updateDetails<K extends keyof ProductDetails>(key: K, value: ProductDetails[K]) {
    setDetails({ ...details, [key]: value });
  }

  function addTag() {
    const incomingTags = tagInput
      .split(/[,、]/)
      .map((tag) => tag.trim())
      .filter(Boolean);

    if (incomingTags.length === 0) return;

    const tooLongTags = incomingTags.filter((tag) => tag.length > 20);
    if (tooLongTags.length > 0) {
      showNotice("20文字を超えるタグがあります。");
      return;
    }

    const mergedTags = uniqueList([...seo.tags, ...incomingTags]).slice(0, 13);
    if (seo.tags.length + incomingTags.length > 13 || uniqueList([...seo.tags, ...incomingTags]).length > 13) {
      showNotice("タグは最大13個まで反映しました。");
    } else if (incomingTags.length > 1) {
      showNotice(`${incomingTags.length}個のタグを反映しました。`);
    }

    if (mergedTags.length === seo.tags.length && incomingTags.every((tag) => seo.tags.includes(tag))) {
      showNotice("同じタグは追加済みです。");
      return;
    }

    setSeo({ ...seo, tags: mergedTags });
    setTagInput("");
  }

  function removeTag(tag: string) {
    setSeo({ ...seo, tags: seo.tags.filter((item) => item !== tag) });
  }

  function handlePdfFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      showNotice("PDFファイルのみ選択できます。");
      event.target.value = "";
      return;
    }
    setDelivery({ ...delivery, deliveryPdfName: file.name });
  }

  function handleZipFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".zip")) {
      showNotice("ZIPファイルのみ選択できます。");
      event.target.value = "";
      return;
    }
    setDelivery({ ...delivery, zipFileName: file.name });
  }

  function handleThumbnail(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showNotice("画像ファイルのみ選択できます。");
      event.target.value = "";
      return;
    }
    setListingImages({ ...listingImages, thumbnail: makeImageAsset(file) });
  }

  function handleListingImages(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []).filter((file) => file.type.startsWith("image/"));
    const slots = Math.max(0, 10 - listingImages.images.length);
    if (files.length > slots) showNotice("商品画像は最大10枚です。");
    setListingImages({
      ...listingImages,
      images: [...listingImages.images, ...files.slice(0, slots).map(makeImageAsset)]
    });
    event.target.value = "";
  }

  function removeListingImage(id: string) {
    setListingImages({ ...listingImages, images: listingImages.images.filter((image) => image.id !== id) });
  }

  function runGenerate() {
    if (!canGenerate) {
      showNotice("商品タイトルと説明文は必須です。");
      return;
    }
    setGenerated(generateContent(basic, seo, delivery, details));
    showNotice("全プラットフォーム用に生成しました。");
  }

  function runGenerateAdobe() {
    if (!canGenerate) {
      showNotice("商品タイトルと説明文は必須です。");
      return;
    }
    const adobeOnly = generateContent(basic, seo, delivery, details);
    setGenerated({
      ...generated,
      adobeTitle: adobeOnly.adobeTitle,
      adobeKeywords: adobeOnly.adobeKeywords
    });
    showNotice("Adobe Stock用に生成しました。");
  }

  function saveProduct() {
    if (!canGenerate) {
      showNotice("商品タイトルと説明文は必須です。");
      return;
    }
    const now = new Date().toISOString();
    const product: Product = {
      id: editingId || crypto.randomUUID(),
      basic,
      seo,
      delivery,
      listingImages,
      details,
      generated,
      createdAt: editingId ? products.find((item) => item.id === editingId)?.createdAt || now : now,
      updatedAt: now
    };
    setProducts((current) => (editingId ? current.map((item) => (item.id === editingId ? product : item)) : [product, ...current]));
    setEditingId(product.id);
    showNotice("ローカルに保存しました。");
  }

  function newProduct() {
    setEditingId(null);
    setBasic(blankBasic);
    setSeo(blankSeo);
    setDelivery(blankDelivery);
    setListingImages(blankListingImages);
    setDetails(blankDetails);
    setGenerated(blankGenerated);
    setTagInput("");
    setActiveTab("Etsy");
  }

  function loadProduct(product: Product) {
    setEditingId(product.id);
    setBasic(product.basic);
    setSeo(product.seo);
    setDelivery(product.delivery);
    setListingImages(product.listingImages);
    setDetails(product.details);
    setGenerated(product.generated);
    setTagInput("");
    setActiveTab("Etsy");
  }

  function deleteProduct(id: string) {
    setProducts(products.filter((product) => product.id !== id));
    if (editingId === id) newProduct();
  }

  async function copyText(value: string) {
    await navigator.clipboard.writeText(value);
    showNotice("コピーしました。");
  }

  async function copyAdobe(value: string, field: "title" | "keywords") {
    await navigator.clipboard.writeText(value);
    setCopiedField(field);
    showNotice("Copied!");
    window.setTimeout(() => setCopiedField(null), 1500);
  }

  function updateGenerated(key: keyof GeneratedContent, value: string) {
    setGenerated({ ...generated, [key]: value });
  }

  function renderTextField(label: string, value: string, onChange: (value: string) => void, multiline = false, extra?: { maxLength?: number; placeholder?: string; type?: string }) {
    return (
      <label className="field">
        <span>{label}</span>
        {multiline ? (
          <textarea value={value} maxLength={extra?.maxLength} placeholder={extra?.placeholder} onChange={(event) => onChange(event.target.value)} />
        ) : (
          <input value={value} type={extra?.type || "text"} maxLength={extra?.maxLength} placeholder={extra?.placeholder} onChange={(event) => onChange(event.target.value)} />
        )}
      </label>
    );
  }

  function renderOutput(label: string, keyName: keyof GeneratedContent, multiline = true) {
    return (
      <div className="output-field">
        <div className="output-head">
          <label>{label}</label>
          <button className="ghost-button" onClick={() => copyText(generated[keyName])}>コピー</button>
        </div>
        {multiline ? (
          <textarea value={generated[keyName]} onChange={(event) => updateGenerated(keyName, event.target.value)} />
        ) : (
          <input value={generated[keyName]} onChange={(event) => updateGenerated(keyName, event.target.value)} />
        )}
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">CP</div>
          <div>
            <strong>Clipart Publisher Pro</strong>
            <span>ローカルEtsy下書きスタジオ</span>
          </div>
        </div>
        <nav>
          {sidebarTabs.map((tab) => (
            <button key={tab} className={activeTab === tab ? "active" : ""} onClick={() => setActiveTab(tab)}>
              {tabLabels[tab]}
            </button>
          ))}
        </nav>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">ローカル保存のみのEtsy下書きデータ</p>
            <h1>{tabLabels[activeTab]}</h1>
          </div>
          <div className="notice">{notice}</div>
        </header>

        {activeTab === "Dashboard" && (
          <section className="panel">
            <div className="metric-row">
              <div><strong>{stats.products}</strong><span>保存済み商品</span></div>
              <div><strong>{stats.tags}</strong><span>タグ合計</span></div>
              <div><strong>{stats.images}</strong><span>画像ファイル名</span></div>
            </div>
            <div className="card-grid">
              {products.map((product) => (
                <article className="product-card" key={product.id} onClick={() => loadProduct(product)}>
                  <h3>{product.basic.title}</h3>
                  <p>{product.details.theme || product.basic.category || "テーマ未設定"}</p>
                  <dl>
                    <div><dt>PNG</dt><dd>{product.details.pngCount || "-"}</dd></div>
                    <div><dt>タグ数</dt><dd>{product.seo.tags.length}</dd></div>
                    <div><dt>作成日時</dt><dd>{new Date(product.createdAt).toLocaleString()}</dd></div>
                  </dl>
                  <button className="delete-button" onClick={(event) => { event.stopPropagation(); deleteProduct(product.id); }}>削除</button>
                </article>
              ))}
              {products.length === 0 && <div className="empty-state">保存した商品がここに表示されます。</div>}
            </div>
          </section>
        )}

        {activeTab === "Etsy" && (
          <section className="etsy-grid">
            <div className="section-card span-2">
              <div className="section-title">
                <h2>1. 基本出品情報</h2>
                <span>{editingId ? "保存済み商品を編集中" : "新規商品"}</span>
              </div>
              <label className="field">
                <span>商品タイトル *</span>
                <input value={basic.title} maxLength={140} onChange={(event) => updateBasic("title", event.target.value)} />
                <small>{basic.title.length}/140</small>
              </label>
              {renderTextField("説明文 *", basic.description, (value) => updateBasic("description", value), true)}
              <div className="three-col">
                {renderTextField("価格", basic.price, (value) => updateBasic("price", value), false, { type: "number", placeholder: "4.99" })}
                {renderTextField("数量", basic.quantity, (value) => updateBasic("quantity", value), false, { type: "number" })}
                <label className="field">
                  <span>商品タイプ</span>
                  <input value={basic.productType} readOnly />
                </label>
                <label className="field">
                  <span>更新方法</span>
                  <select value={basic.renewalOption} onChange={(event) => updateBasic("renewalOption", event.target.value as BasicListingInfo["renewalOption"])}>
                    <option value="Manual">手動</option>
                    <option value="Automatic">自動</option>
                  </select>
                </label>
                <label className="field">
                  <span>制作者</span>
                  <input value={basic.whoMadeIt} readOnly />
                </label>
                {renderTextField("制作時期", basic.whenMade, (value) => updateBasic("whenMade", value), false, { placeholder: "2020-2026 / Made to order / etc" })}
              </div>
              {renderTextField("カテゴリ", basic.category, (value) => updateBasic("category", value), false, { placeholder: "Clipart / Digital / PNG / Party Supplies" })}
            </div>

            <div className="section-card">
              <div className="section-title">
                <h2>2. SEO</h2>
              </div>
              <label className="field">
                <span>タグ</span>
                <div className="tag-row">
                  <input value={tagInput} placeholder="例: halloween, ghost, tea party" onChange={(event) => setTagInput(event.target.value)} onKeyDown={(event) => event.key === "Enter" && addTag()} />
                  <button onClick={addTag}>追加</button>
                </div>
                <small>{seo.tags.length}/13 個、カンマ区切りでまとめて追加できます。各タグ20文字以内</small>
                <div className="chips">
                  {seo.tags.map((tag) => <button key={tag} onClick={() => removeTag(tag)}>{tag}<span>×</span></button>)}
                </div>
              </label>
              <div className="two-col">
                {renderTextField("素材", seo.materials, (value) => updateSeo("materials", value))}
                {renderTextField("用途・行事", seo.occasion, (value) => updateSeo("occasion", value))}
                {renderTextField("ホリデー", seo.holiday, (value) => updateSeo("holiday", value))}
                {renderTextField("メインカラー", seo.primaryColor, (value) => updateSeo("primaryColor", value))}
                {renderTextField("サブカラー", seo.secondaryColor, (value) => updateSeo("secondaryColor", value))}
                {renderTextField("スタイル", seo.style, (value) => updateSeo("style", value))}
              </div>
            </div>

            <div className="section-card">
              <div className="section-title">
                <h2>3. デジタル納品ファイル</h2>
              </div>
              <label className="field">
                <span>納品タイプ</span>
                <select value={delivery.deliveryType} onChange={(event) => updateDelivery("deliveryType", event.target.value as DeliveryInfo["deliveryType"])}>
                  <option value="PDF with Google Drive Link">Google Driveリンク付きPDF</option>
                  <option value="ZIP File">ZIPファイル</option>
                  <option value="Direct PNG Files">PNGファイル直接納品</option>
                </select>
              </label>
              <label className="upload-box">
                <strong>納品PDFアップロード</strong>
                <span>PDFのみ。ファイル名だけローカル保存されます。</span>
                <input type="file" accept="application/pdf,.pdf" onChange={handlePdfFile} />
                <em>{delivery.deliveryPdfName || "PDF未選択"}</em>
              </label>
              <label className="upload-box">
                <strong>ZIPファイルアップロード</strong>
                <span>ZIPのみ。ファイル名だけローカル保存されます。</span>
                <input type="file" accept=".zip,application/zip,application/x-zip-compressed" onChange={handleZipFile} />
                <em>{delivery.zipFileName || "ZIP未選択"}</em>
              </label>
              {renderTextField("Google Driveリンク", delivery.googleDriveLink, (value) => updateDelivery("googleDriveLink", value), false, { placeholder: "https://drive.google.com/..." })}
              {renderTextField("ダウンロードメモ", delivery.downloadNote, (value) => updateDelivery("downloadNote", value), true)}
            </div>

            <div className="section-card span-2">
              <div className="section-title">
                <h2>4. 商品画像</h2>
                <span>{listingImages.images.length}/10 枚</span>
              </div>
              <div className="image-upload-grid">
                <label className="upload-box tall">
                  <strong>サムネイル画像アップロード</strong>
                  <span>画像ファイル。プレビューはこのローカル作業用です。</span>
                  <input type="file" accept="image/*" onChange={handleThumbnail} />
                  {listingImages.thumbnail ? (
                    <div className="thumb-preview">
                      <img src={listingImages.thumbnail.previewUrl} alt={listingImages.thumbnail.name} />
                      <em>{listingImages.thumbnail.name}</em>
                    </div>
                  ) : (
                    <em>サムネイル未選択</em>
                  )}
                </label>
                <label className="upload-box tall">
                  <strong>商品画像アップロード</strong>
                  <span>Etsy商品画像用に最大10枚まで追加できます。</span>
                  <input type="file" accept="image/*" multiple onChange={handleListingImages} />
                  <em>画像を選択するドラッグ&ドロップ風エリア</em>
                </label>
              </div>
              <div className="preview-grid">
                {listingImages.images.map((image) => (
                  <div className="image-card" key={image.id}>
                    <img src={image.previewUrl} alt={image.name} />
                    <span>{image.name}</span>
                    <button onClick={() => removeListingImage(image.id)}>削除</button>
                  </div>
                ))}
                {listingImages.images.length === 0 && <div className="empty-inline">商品画像プレビューがここに表示されます。</div>}
              </div>
              {renderTextField("画像メモ", listingImages.imageNotes, (value) => setListingImages({ ...listingImages, imageNotes: value }), true)}
            </div>

            <div className="section-card">
              <div className="section-title">
                <h2>5. クリップアート商品詳細</h2>
              </div>
              <div className="two-col">
                {renderTextField("PNG数", details.pngCount, (value) => updateDetails("pngCount", value))}
                {renderTextField("ファイル形式", details.fileType, (value) => updateDetails("fileType", value))}
                {renderTextField("画像サイズ", details.imageSize, (value) => updateDetails("imageSize", value))}
                {renderTextField("DPI", details.dpi, (value) => updateDetails("dpi", value))}
                <label className="field">
                  <span>背景透過</span>
                  <select value={details.transparentBackground} onChange={(event) => updateDetails("transparentBackground", event.target.value as YesNo)}>
                    <option value="Yes">はい</option>
                    <option value="No">いいえ</option>
                  </select>
                </label>
                {renderTextField("テーマ", details.theme, (value) => updateDetails("theme", value))}
                {renderTextField("主なモチーフ", details.mainMotifs, (value) => updateDetails("mainMotifs", value))}
                {renderTextField("カラーパレット", details.colorPalette, (value) => updateDetails("colorPalette", value))}
                {renderTextField("アートスタイル", details.artStyle, (value) => updateDetails("artStyle", value))}
                {renderTextField("ターゲット顧客", details.targetCustomer, (value) => updateDetails("targetCustomer", value))}
                {renderTextField("使用例", details.usageExamples, (value) => updateDetails("usageExamples", value))}
                <label className="field">
                  <span>商用利用可</span>
                  <select value={details.commercialUseAllowed} onChange={(event) => updateDetails("commercialUseAllowed", event.target.value as YesNo)}>
                    <option value="Yes">はい</option>
                    <option value="No">いいえ</option>
                  </select>
                </label>
                <label className="field">
                  <span>AI生成</span>
                  <select value={details.aiGenerated} onChange={(event) => updateDetails("aiGenerated", event.target.value as YesNo)}>
                    <option value="No">いいえ</option>
                    <option value="Yes">はい</option>
                  </select>
                </label>
              </div>
              {renderTextField("メモ", details.notes, (value) => updateDetails("notes", value), true)}
            </div>

            <div className="section-card">
              <div className="section-title">
                <h2>6. 下書きプレビュー</h2>
              </div>
              <pre className="draft-preview">{draftPreview}</pre>
            </div>

            <div className="section-card span-2">
              <div className="actions">
                <button onClick={runGenerate}>すべて生成</button>
                <button className="secondary-button" onClick={saveProduct}>商品を保存</button>
                <button className="ghost-button" onClick={newProduct}>新規作成</button>
                <button className="ghost-button" onClick={() => copyText(draftPreview)}>Etsy下書きデータをコピー</button>
                <div className="future-action">
                  <button disabled>将来機能: Etsy下書き作成</button>
                  <small>API連携は後で追加予定</small>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeTab === "Adobe Stock" && (
          <section className="adobe-panel">
            <div className="adobe-toolbar">
              <a className="external-link-button" href="https://contributor.stock.adobe.com/" target="_blank" rel="noreferrer">
                Open Adobe Stock Contributor <span aria-hidden="true">↗</span>
              </a>
              <button className="secondary-button" onClick={runGenerateAdobe}>Generate Adobe Stock</button>
            </div>

            <div className="adobe-card">
              <div className="output-head">
                <div>
                  <label>Adobe Title</label>
                  <small>{generated.adobeTitle.length}/200 characters</small>
                </div>
                <button className="ghost-button" onClick={() => copyAdobe(generated.adobeTitle, "title")}>
                  {copiedField === "title" ? "Copied!" : "Copy Title"}
                </button>
              </div>
              <input
                value={generated.adobeTitle}
                maxLength={200}
                onChange={(event) => updateGenerated("adobeTitle", event.target.value)}
                placeholder="Generate from Etsy title, theme, motifs, and art style"
              />
            </div>

            <div className="adobe-card">
              <div className="output-head">
                <div>
                  <label>Adobe Keywords</label>
                  <small>
                    {countKeywords(generated.adobeKeywords)} keywords / {Math.max(0, 49 - countKeywords(generated.adobeKeywords))} remaining
                  </small>
                </div>
                <button className="ghost-button" onClick={() => copyAdobe(generated.adobeKeywords, "keywords")}>
                  {copiedField === "keywords" ? "Copied!" : "Copy Keywords"}
                </button>
              </div>
              <textarea
                value={generated.adobeKeywords}
                onChange={(event) => updateGenerated("adobeKeywords", event.target.value)}
                placeholder="clipart, png, watercolor, halloween, ghost, tea party..."
              />
              <small>Minimum 5, maximum 49. Keep comma-separated keywords.</small>
            </div>
          </section>
        )}

        {activeTab === "Creative Market" && (
          <section className="panel output-panel">
            {renderOutput("Creative Marketタイトル", "creativeTitle", false)}
            {renderOutput("商品説明", "creativeDescription")}
            {renderOutput("含まれる内容", "creativeIncluded")}
            {renderOutput("おすすめ用途", "creativeIdealFor")}
            {renderOutput("ライセンスメモ", "creativeLicense")}
            {renderOutput("タグ", "creativeTags")}
          </section>
        )}

        {activeTab === "Pinterest" && (
          <section className="panel output-panel">
            {renderOutput("Pinterestタイトル", "pinterestTitle", false)}
            {renderOutput("Pinterest説明文", "pinterestDescription")}
            {renderOutput("ピン案タイトル10個", "pinIdeas")}
            {renderOutput("ハッシュタグ", "hashtags")}
          </section>
        )}

        {activeTab === "Settings" && (
          <section className="panel settings-panel">
            <h2>ローカル専用の出品準備ワークスペース</h2>
            <p>Clipart Publisher Pro は保存した商品データをこのブラウザの localStorage のみに保存します。実ファイルはアップロードも保存もされず、選択したファイル名と一時的なプレビューURLだけを下書き準備用に保持します。</p>
            <div className="placeholder">将来の Etsy API 連携プレースホルダー</div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
