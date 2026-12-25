/**
 * AMINZADA CARPETS — Mobile & Desktop Owner Admin Portal
 * 
 * Secure, intuitive management dashboard allowing non-technical owners
 * to upload photos, edit descriptions, adjust sizes, manage collections,
 * and track customer inquiries directly from their phone, tablet, or laptop.
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { catalogService } from '../services/catalogService';
import {
  Product,
  Collection,
  ProductImage,
  InquiryRecord,
  AvailabilityStatus,
  InquiryStatus,
  StoreSettings,
} from '../types';
import { BUSINESS_CONFIG } from '../config/business';
import { auth, googleProvider, uploadCarpetImage } from '../services/firebase';
import {
  DEFAULT_HERO_SETTINGS,
  storeSettingsService,
} from '../services/settingsService';
import { isAuthorizedAdminEmail } from '../utils/adminAuth';
import { getAvailabilityBadge } from '../utils/productDisplay';
import { downloadInquiriesCsv } from '../utils/csvExport';
import {
  summarizeCatalogHealth,
  getPlaceholderPhotoCount,
} from '../utils/catalogAudit';
import {
  generateRugListing,
  imageUrlToBase64,
} from '../services/aiService';
import {
  Lock,
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Camera,
  Layers,
  ShoppingBag,
  Inbox,
  RefreshCw,
  LogOut,
  ExternalLink,
  MessageCircle,
  Mail,
  Search,
  X,
  Star,
  Download,
  ShieldCheck,
  Save,
  Settings,
  Copy,
  ImageOff,
  Sparkles,
  Loader2,
} from 'lucide-react';

const INQUIRY_STATUS_OPTIONS: { value: InquiryStatus; label: string; badgeClass: string }[] = [
  { value: 'new', label: 'New', badgeClass: 'bg-[#D53E0F] text-white' },
  { value: 'contacted', label: 'Contacted', badgeClass: 'bg-[#5E0006] text-[#FAF8F3]' },
  { value: 'quoted', label: 'Quoted', badgeClass: 'bg-[#252321] text-[#FAF8F3]' },
  { value: 'closed', label: 'Closed', badgeClass: 'bg-[#77716B] text-[#FAF8F3]' },
];

export function AdminPage() {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<'products' | 'collections' | 'inquiries' | 'settings' | 'sync'>('products');

  const isAdmin = isAuthorizedAdminEmail(authUser?.email, authUser?.emailVerified);

  // Catalog State
  const [products, setProducts] = useState<Product[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCollectionFilter, setSelectedCollectionFilter] = useState('all');
  const [productHealthFilter, setProductHealthFilter] = useState<'all' | 'published' | 'drafts' | 'placeholders' | 'duplicates'>('all');

  // Inquiries Pipeline State
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [notesDrafts, setNotesDrafts] = useState<Record<string, string>>({});
  const [savingInquiryId, setSavingInquiryId] = useState<string | null>(null);

  // Modals & Notifications
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isCollectionModalOpen, setIsCollectionModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Store & Hero Settings Form State
  const [settingsForm, setSettingsForm] = useState<StoreSettings>(() => {
    const eff = storeSettingsService.getEffective();
    return {
      whatsappDisplay: eff.whatsappDisplay,
      whatsappDigits: eff.whatsappDigits,
      telephoneDisplay: eff.telephoneDisplay,
      telephoneDial: eff.telephoneDial,
      email: eff.email,
      instagramUrl: eff.instagramUrl,
      facebookUrl: eff.facebookUrl,
      heroEyebrow: eff.heroEyebrow,
      heroHeading: eff.heroHeading,
      heroHeadingAccent: eff.heroHeadingAccent,
      heroSubheading: eff.heroSubheading,
      heroImageUrl: eff.heroImageUrl,
      heroPrimaryCtaLabel: eff.heroPrimaryCtaLabel,
      heroSecondaryCtaLabel: eff.heroSecondaryCtaLabel,
    };
  });
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isUploadingHero, setIsUploadingHero] = useState(false);

  const showFeedback = useCallback((text: string, type: 'success' | 'error') => {
    setFeedbackMessage({ text, type });
    setTimeout(() => {
      setFeedbackMessage(null);
    }, 4000);
  }, []);

  const loadData = useCallback(() => {
    setProducts(catalogService.getAllProductsIncludingDrafts());
    setCollections(catalogService.getAllCollections());
    if (isAdmin) {
      catalogService.getAllInquiries().then((records) => {
        setInquiries(records);
        setNotesDrafts((prev) => {
          const next = { ...prev };
          records.forEach((r) => {
            if (!(r.id in next)) {
              next[r.id] = r.adminNotes || '';
            }
          });
          return next;
        });
      });
    }
  }, [isAdmin]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthLoading(false);
      setAuthError('');
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (isAdmin) {
      loadData();
    }
  }, [isAdmin, loadData]);

  // Subscribe to live catalog updates
  useEffect(() => {
    if (!isAdmin) return;
    const unsubscribe = catalogService.subscribe(() => {
      loadData();
    });
    const unsubscribeSettings = storeSettingsService.subscribe(() => {
      const eff = storeSettingsService.getEffective();
      setSettingsForm((prev) => ({
        ...prev,
        whatsappDisplay: eff.whatsappDisplay,
        whatsappDigits: eff.whatsappDigits,
        telephoneDisplay: eff.telephoneDisplay,
        telephoneDial: eff.telephoneDial,
        email: eff.email,
        instagramUrl: eff.instagramUrl,
        facebookUrl: eff.facebookUrl,
        heroEyebrow: eff.heroEyebrow,
        heroHeading: eff.heroHeading,
        heroHeadingAccent: eff.heroHeadingAccent,
        heroSubheading: eff.heroSubheading,
        heroImageUrl: eff.heroImageUrl,
        heroPrimaryCtaLabel: eff.heroPrimaryCtaLabel,
        heroSecondaryCtaLabel: eff.heroSecondaryCtaLabel,
      }));
    });
    return () => {
      unsubscribe();
      unsubscribeSettings();
    };
  }, [isAdmin, loadData]);

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setAuthError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (!isAuthorizedAdminEmail(result.user.email, result.user.emailVerified)) {
        setAuthError(
          `Signed in as ${result.user.email || 'unknown account'}, which is not authorized for admin access.`
        );
      } else {
        showFeedback('Welcome to AMINZADA CARPETS Admin Portal', 'success');
      }
    } catch (err: any) {
      const code = err?.code || 'unknown';
      console.error('Google Sign-In failed:', code, err?.message || err);
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in popup was closed before completing.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError(
          'Your browser blocked the Google sign-in popup. Please allow popups for this site and tap Sign in with Google again.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setAuthError(
          `This domain (${host}) is not authorized for Google Sign-In yet. Add it under Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else if (code === 'auth/operation-not-allowed') {
        setAuthError(
          'Google Sign-In is not enabled in Firebase Authentication for this project. Enable the Google provider in Firebase Console → Authentication → Sign-in method.'
        );
      } else if (code === 'auth/cancelled-popup-request') {
        setAuthError('A previous sign-in popup was cancelled. Please try once more.');
      } else if (code === 'auth/network-request-failed') {
        setAuthError('Network error during Google Sign-In. Please check your connection and disable blockers.');
      } else {
        setAuthError(
          `Google sign-in failed (${code}). ${err?.message ? String(err.message) : 'Please try again or allow popups for this site.'}`
        );
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setInquiries([]);
      setNotesDrafts({});
      setAuthError('');
    } catch {
      showFeedback('Could not sign out cleanly. Please refresh the page.', 'error');
    }
  };

  // Product Form State
  const [productForm, setProductForm] = useState<{
    name: string;
    sku: string;
    collectionId: string;
    shortDescription: string;
    fullDescription: string;
    pattern: string;
    primaryColors: string;
    availableSizes: string[];
    newSizeInput: string;
    quality: string;
    materials: string;
    pileType: string;
    washingType: string;
    countryOfOrigin: string;
    availabilityStatus: AvailabilityStatus;
    featured: boolean;
    published: boolean;
    images: {
      front: string;
      back: string;
      near: string;
      detail: string;
    };
  }>({
    name: '',
    sku: '',
    collectionId: '',
    shortDescription: '',
    fullDescription: '',
    pattern: 'Traditional Afghan Motif',
    primaryColors: 'Burgundy, Gold, Cream',
    availableSizes: ['6 x 9 ft (183 x 274 cm)', '8 x 10 ft (244 x 305 cm)', '9 x 12 ft (274 x 366 cm)'],
    newSizeInput: '',
    quality: 'Master Workshop Hand-Knotted',
    materials: '100% Hand-Spun Ghazni Wool on Cotton Foundation',
    pileType: 'Dense Hand-Sheared Low-Medium Pile',
    washingType: 'Traditional Herbal & Mineral Wash',
    countryOfOrigin: 'Afghanistan (Northern Traditional Weaving Regions)',
    availabilityStatus: 'in_stock',
    featured: false,
    published: true,
    images: {
      front: '',
      back: '',
      near: '',
      detail: ''
    }
  });

  const [uploadingImageRole, setUploadingImageRole] = useState<string | null>(null);
  const [aiGenerating, setAiGenerating] = useState(false);

  const handleGenerateWithAi = async () => {
    if (!productForm.name.trim() && !productForm.images.front) {
      showFeedback('Enter a carpet name or upload a front photo first so AI can draft copy.', 'error');
      return;
    }

    setAiGenerating(true);
    try {
      const selectedCollection = collections.find((c) => c.id === productForm.collectionId);
      const imageData = productForm.images.front
        ? await imageUrlToBase64(productForm.images.front, 1024, 0.8)
        : null;

      const draft = await generateRugListing({
        name: productForm.name.trim() || undefined,
        collectionName: selectedCollection?.name || undefined,
        sku: productForm.sku.trim() || undefined,
        dimensions: productForm.availableSizes[0] || undefined,
        materials: productForm.materials.trim() || undefined,
        countryOfOrigin: productForm.countryOfOrigin.trim() || undefined,
        imageBase64: imageData?.base64,
        mimeType: imageData?.mimeType,
      });

      setProductForm((prev) => ({
        ...prev,
        shortDescription: draft.shortDescription || prev.shortDescription,
        fullDescription: draft.fullDescription || prev.fullDescription,
        pattern: draft.pattern || prev.pattern,
        primaryColors:
          draft.primaryColors.length > 0 ? draft.primaryColors.join(', ') : prev.primaryColors,
      }));
      showFeedback('AI drafted catalog descriptions, pattern, and palette. Review before saving.', 'success');
    } catch (err) {
      showFeedback(
        err instanceof Error ? err.message : 'Unable to generate listing copy right now.',
        'error'
      );
    } finally {
      setAiGenerating(false);
    }
  };

  // Collection Form State
  const [collectionForm, setCollectionForm] = useState<{
    name: string;
    slug: string;
    description: string;
    coverImage: string;
  }>({
    name: '',
    slug: '',
    description: '',
    coverImage: ''
  });

  const openAddProductModal = () => {
    setEditingProduct(null);
    const defaultCol = collections[0]?.id || 'heritage-afghan';
    setProductForm({
      name: '',
      sku: `AC-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      collectionId: defaultCol,
      shortDescription: '',
      fullDescription: '',
      pattern: 'Traditional Afghan Medallion & Floral Weave',
      primaryColors: 'Rust Red, Natural Wool, Deep Navy',
      availableSizes: ['5 x 8 ft (152 x 244 cm)', '6 x 9 ft (183 x 274 cm)', '8 x 10 ft (244 x 305 cm)'],
      newSizeInput: '',
      quality: 'Hand-Knotted Heritage Wool',
      materials: 'Hand-Spun High-Altitude Wool on Cotton Warp',
      pileType: 'Refined Low-Medium Cut Pile',
      washingType: 'Herbal Wash & Sun Luster Finish',
      countryOfOrigin: 'Afghanistan',
      availabilityStatus: 'in_stock',
      featured: false,
      published: true,
      images: {
        front: '',
        back: '',
        near: '',
        detail: ''
      }
    });
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (prod: Product) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name,
      sku: prod.sku,
      collectionId: prod.collectionId,
      shortDescription: prod.shortDescription,
      fullDescription: prod.fullDescription,
      pattern: prod.pattern,
      primaryColors: prod.primaryColors.join(', '),
      availableSizes: [...prod.availableSizes],
      newSizeInput: '',
      quality: prod.quality || '',
      materials: prod.materials || '',
      pileType: prod.pileType || '',
      washingType: prod.washingType || '',
      countryOfOrigin: prod.countryOfOrigin || '',
      availabilityStatus: prod.availabilityStatus || 'in_stock',
      featured: prod.featured === true,
      published: prod.published !== false,
      images: {
        front: prod.images.find((i) => i.role === 'front')?.url || '',
        back: prod.images.find((i) => i.role === 'back')?.url || '',
        near: prod.images.find((i) => i.role === 'near')?.url || '',
        detail: prod.images.find((i) => i.role === 'detail')?.url || ''
      }
    });
    setIsProductModalOpen(true);
  };

  const handleImageFileUpload = async (role: 'front' | 'back' | 'near' | 'detail', file: File) => {
    setUploadingImageRole(role);
    try {
      const url = await uploadCarpetImage(file, 'carpets');
      setProductForm((prev) => ({
        ...prev,
        images: {
          ...prev.images,
          [role]: url
        }
      }));
      showFeedback(`${role.toUpperCase()} perspective uploaded successfully!`, 'success');
    } catch (err) {
      showFeedback('Failed to upload image. Please try again.', 'error');
    } finally {
      setUploadingImageRole(null);
    }
  };

  const handleAddSizePreset = (sizePreset: string) => {
    if (!productForm.availableSizes.includes(sizePreset)) {
      setProductForm((prev) => ({
        ...prev,
        availableSizes: [...prev.availableSizes, sizePreset]
      }));
    }
  };

  const handleAddCustomSize = () => {
    if (productForm.newSizeInput.trim() && !productForm.availableSizes.includes(productForm.newSizeInput.trim())) {
      setProductForm((prev) => ({
        ...prev,
        availableSizes: [...prev.availableSizes, prev.newSizeInput.trim()],
        newSizeInput: ''
      }));
    }
  };

  const handleRemoveSize = (sizeToRemove: string) => {
    setProductForm((prev) => ({
      ...prev,
      availableSizes: prev.availableSizes.filter((s) => s !== sizeToRemove)
    }));
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name.trim()) {
      showFeedback('Carpet name is required', 'error');
      return;
    }

    setIsSaving(true);
    try {
      const col = collections.find((c) => c.id === productForm.collectionId) || collections[0];
      const id = editingProduct?.id || `prod_${Date.now()}`;
      const slug =
        editingProduct?.slug ||
        productForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') ||
        id;

      // Assemble 4 required images
      const fallbackUrl = productForm.images.front || '/assets/aistudio/homepage_hero_showcase_image_b47979ab.webp';
      const images: [ProductImage, ProductImage, ProductImage, ProductImage] = [
        {
          role: 'front',
          url: productForm.images.front || fallbackUrl,
          alt: `${productForm.name} - Front View`,
          caption: 'Full Field Perspective',
          sortOrder: 1
        },
        {
          role: 'back',
          url: productForm.images.back || productForm.images.front || fallbackUrl,
          alt: `${productForm.name} - Reverse Weave`,
          caption: 'Back Weave & Knot Foundation',
          sortOrder: 2
        },
        {
          role: 'near',
          url: productForm.images.near || productForm.images.front || fallbackUrl,
          alt: `${productForm.name} - Near Pile`,
          caption: 'Close-Up Wool Texture',
          sortOrder: 3
        },
        {
          role: 'detail',
          url: productForm.images.detail || productForm.images.front || fallbackUrl,
          alt: `${productForm.name} - Detail Motif`,
          caption: 'Artisan Border & Ornament',
          sortOrder: 4
        }
      ];

      const productToSave: Product = {
        id,
        name: productForm.name.trim(),
        slug,
        sku: productForm.sku.trim() || `AC-${id.slice(-4).toUpperCase()}`,
        collectionId: col ? col.id : 'heritage-afghan',
        collectionName: col ? col.name : 'Afghan Heritage',
        shortDescription: productForm.shortDescription.trim() || `${productForm.name} is a fine hand-knotted carpet inspired by enduring regional rug traditions.`,
        fullDescription: productForm.fullDescription.trim() || `${productForm.name} exemplifies meticulous hand-knotting, expressive geometric harmony, and natural hand-spun wool fibers crafted for discerning interior spaces.`,
        dimensions: productForm.availableSizes[0] || '6 x 9 ft',
        availableSizes: productForm.availableSizes.length > 0 ? productForm.availableSizes : ['6 x 9 ft (183 x 274 cm)'],
        quality: productForm.quality,
        materials: productForm.materials,
        washingType: productForm.washingType,
        pileType: productForm.pileType,
        countryOfOrigin: productForm.countryOfOrigin,
        constructionMethod: 'Traditional Hand-Knotted Loom',
        primaryColors: productForm.primaryColors.split(',').map((s) => s.trim()).filter(Boolean),
        pattern: productForm.pattern,
        intendedUse: 'Living Room, Dining Hall, Private Gallery, Executive Suite',
        availabilityStatus: productForm.availabilityStatus,
        featured: productForm.featured,
        price: null,
        showPrice: false,
        images,
        seoTitle: `${productForm.name} | AMINZADA CARPETS`,
        seoDescription: `${productForm.name} - Premium Afghan hand-knotted carpet with authentic heritage motifs.`,
        createdAt: editingProduct?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        published: productForm.published
      };

      await catalogService.saveProduct(productToSave);
      setIsProductModalOpen(false);
      showFeedback(
        productForm.published
          ? `Carpet "${productForm.name}" published live to storefront!`
          : `Carpet "${productForm.name}" saved as Draft (hidden from storefront).`,
        'success'
      );
    } catch (err) {
      console.error(err);
      showFeedback('Failed to save carpet. Please check connection.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to remove "${name}" from the catalog?`)) {
      try {
        await catalogService.deleteProduct(id);
        showFeedback(`"${name}" removed from catalog.`, 'success');
      } catch (err) {
        showFeedback('Could not delete product.', 'error');
      }
    }
  };

  const handleToggleFeatured = async (prod: Product) => {
    const nextFeatured = prod.featured !== true;
    try {
      await catalogService.saveProduct({
        ...prod,
        featured: nextFeatured,
        updatedAt: new Date().toISOString(),
      });
      showFeedback(
        nextFeatured
          ? `"${prod.name}" pinned to homepage Featured Rugs.`
          : `"${prod.name}" removed from homepage Featured Rugs.`,
        'success'
      );
    } catch {
      showFeedback('Could not update featured status.', 'error');
    }
  };

  const handleTogglePublished = async (prod: Product) => {
    const nextPublished = prod.published === false;
    try {
      await catalogService.saveProduct({
        ...prod,
        published: nextPublished,
        updatedAt: new Date().toISOString(),
      });
      showFeedback(
        nextPublished
          ? `"${prod.name}" published live to storefront.`
          : `"${prod.name}" hidden from storefront (Draft).`,
        'success'
      );
    } catch {
      showFeedback('Could not update publish status.', 'error');
    }
  };

  // ---------------- INQUIRIES PIPELINE ----------------

  const handleUpdateInquiryStatus = async (id: string, status: InquiryStatus) => {
    setSavingInquiryId(id);
    try {
      await catalogService.updateInquiry(id, { status });
      setInquiries((prev) =>
        prev.map((inq) =>
          inq.id === id ? { ...inq, status, updatedAt: new Date().toISOString() } : inq
        )
      );
      showFeedback(`Inquiry marked as ${status}.`, 'success');
    } catch {
      showFeedback('Failed to update inquiry status.', 'error');
    } finally {
      setSavingInquiryId(null);
    }
  };

  const handleSaveInquiryNotes = async (id: string) => {
    const adminNotes = (notesDrafts[id] ?? '').trim();
    setSavingInquiryId(id);
    try {
      await catalogService.updateInquiry(id, { adminNotes });
      setInquiries((prev) =>
        prev.map((inq) =>
          inq.id === id ? { ...inq, adminNotes, updatedAt: new Date().toISOString() } : inq
        )
      );
      showFeedback('Private admin notes saved.', 'success');
    } catch {
      showFeedback('Failed to save admin notes.', 'error');
    } finally {
      setSavingInquiryId(null);
    }
  };

  const handleDeleteInquiry = async (id: string, fullName: string) => {
    if (!window.confirm(`Delete inquiry from "${fullName}" permanently?`)) return;
    setSavingInquiryId(id);
    try {
      await catalogService.deleteInquiry(id);
      setInquiries((prev) => prev.filter((inq) => inq.id !== id));
      showFeedback('Inquiry deleted.', 'success');
    } catch {
      showFeedback('Failed to delete inquiry.', 'error');
    } finally {
      setSavingInquiryId(null);
    }
  };

  const filteredInquiries = useMemo(() => {
    if (inquiryStatusFilter === 'all') return inquiries;
    return inquiries.filter((inq) => inq.status === inquiryStatusFilter);
  }, [inquiries, inquiryStatusFilter]);

  // ---------------- COLLECTIONS CRUD ----------------

  const openAddCollectionModal = () => {
    setEditingCollection(null);
    setCollectionForm({
      name: '',
      slug: '',
      description: '',
      coverImage: ''
    });
    setIsCollectionModalOpen(true);
  };

  const openEditCollectionModal = (col: Collection) => {
    setEditingCollection(col);
    setCollectionForm({
      name: col.name,
      slug: col.slug,
      description: col.description,
      coverImage: col.coverImage
    });
    setIsCollectionModalOpen(true);
  };

  const handleCollectionCoverUpload = async (file: File) => {
    setUploadingImageRole('collection-cover');
    try {
      const url = await uploadCarpetImage(file, 'collections');
      setCollectionForm((prev) => ({ ...prev, coverImage: url }));
      showFeedback('Collection cover image uploaded!', 'success');
    } catch (err) {
      showFeedback('Failed to upload cover image.', 'error');
    } finally {
      setUploadingImageRole(null);
    }
  };

  const handleSaveCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collectionForm.name.trim()) {
      showFeedback('Collection name is required.', 'error');
      return;
    }

    setIsSaving(true);
    try {
      const id = editingCollection?.id || `col_${Date.now()}`;
      const slug =
        editingCollection?.slug ||
        collectionForm.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/(^-|-$)/g, '') ||
        collectionForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') ||
        id;

      const collectionToSave: Collection = {
        id,
        name: collectionForm.name.trim(),
        slug,
        description:
          collectionForm.description.trim() ||
          `Curated selection of fine ${collectionForm.name.trim()} crafted with traditional artistry.`,
        coverImage:
          collectionForm.coverImage ||
          editingCollection?.coverImage ||
          '/assets/aistudio/homepage_hero_showcase_image_b47979ab.webp',
        seoTitle: `${collectionForm.name.trim()} | AMINZADA CARPETS`,
        seoDescription:
          collectionForm.description.trim() ||
          `Explore ${collectionForm.name.trim()} at AMINZADA CARPETS.`,
        relatedProductIds: editingCollection?.relatedProductIds || [],
        published: true
      };

      await catalogService.saveCollection(collectionToSave);
      setIsCollectionModalOpen(false);
      showFeedback(`Collection "${collectionToSave.name}" saved and published!`, 'success');
    } catch (err) {
      console.error(err);
      showFeedback('Failed to save collection. Please check connection.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCollection = async (id: string, name: string) => {
    if (window.confirm(`Remove collection "${name}" from the storefront?`)) {
      try {
        await catalogService.deleteCollection(id);
        showFeedback(`Collection "${name}" removed.`, 'success');
      } catch (err) {
        showFeedback('Could not delete collection.', 'error');
      }
    }
  };

  const handleSeedCatalogToCloud = async () => {
    setIsSaving(true);
    try {
      const result = await catalogService.seedInitialDataIfEmpty();
      showFeedback(`Synced ${result.seededProducts} carpets & ${result.seededCollections} collections to Cloud database!`, 'success');
      loadData();
    } catch (err) {
      showFeedback('Failed to sync to cloud database.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleHeroImageUpload = async (file: File) => {
    setIsUploadingHero(true);
    try {
      const url = await uploadCarpetImage(file, 'hero');
      setSettingsForm((prev) => ({ ...prev, heroImageUrl: url }));
      showFeedback('Hero image uploaded! Click Save Settings to publish.', 'success');
    } catch {
      showFeedback('Failed to upload hero image.', 'error');
    } finally {
      setIsUploadingHero(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm.whatsappDisplay.trim()) {
      showFeedback('WhatsApp display number is required.', 'error');
      return;
    }
    if (!settingsForm.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settingsForm.email.trim())) {
      showFeedback('Please enter a valid contact email address.', 'error');
      return;
    }

    setIsSavingSettings(true);
    try {
      const cleanDigits = settingsForm.whatsappDisplay.replace(/[^\d]/g, '');
      const cleanDial = settingsForm.telephoneDisplay.replace(/[^+\d]/g, '');
      await storeSettingsService.save({
        ...settingsForm,
        whatsappDigits: cleanDigits || settingsForm.whatsappDigits,
        telephoneDial: cleanDial || settingsForm.telephoneDial,
      });
      showFeedback('Store contact details and homepage hero updated live!', 'success');
    } catch (err) {
      console.error('Failed to save settings:', err);
      showFeedback('Could not save settings. Please check your connection.', 'error');
    } finally {
      setIsSavingSettings(false);
    }
  };

  // Compute catalog health metrics (drafts, placeholders, duplicates)
  const catalogHealth = useMemo(() => summarizeCatalogHealth(products), [products]);

  // Filter products for display
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      searchQuery === '' ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.collectionName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCollection =
      selectedCollectionFilter === 'all' || p.collectionId === selectedCollectionFilter;

    let matchesHealth = true;
    if (productHealthFilter === 'published') {
      matchesHealth = p.published !== false;
    } else if (productHealthFilter === 'drafts') {
      matchesHealth = p.published === false;
    } else if (productHealthFilter === 'placeholders') {
      matchesHealth = getPlaceholderPhotoCount(p) > 0;
    } else if (productHealthFilter === 'duplicates') {
      matchesHealth = catalogHealth.duplicateIds.has(p.id);
    }

    return matchesSearch && matchesCollection && matchesHealth;
  });

  // ---------------- AUTH SCREENS ----------------
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-4">
        <div className="bg-[#FFFFFF] border border-[#EED9B9] px-8 py-6 rounded-xs shadow-sm text-center space-y-2">
          <RefreshCw className="w-6 h-6 text-[#5E0006] animate-spin mx-auto" />
          <p className="text-xs uppercase tracking-widest text-[#77716B]">Checking Admin Session...</p>
        </div>
      </div>
    );
  }

  if (!authUser) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#FFFFFF] border-2 border-[#5E0006] p-8 shadow-xl rounded-xs space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 bg-[#5E0006] text-[#FAF8F3] rounded-full flex items-center justify-center mx-auto shadow-sm">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-[#252321]">
              Owner Admin Portal
            </h1>
            <p className="text-xs text-[#77716B] leading-relaxed">
              Sign in with your authorized Google administrator account to manage carpets, collections, and customer inquiries.
            </p>
          </div>

          {authError && (
            <div className="p-3 bg-[#D53E0F]/10 border border-[#D53E0F]/30 text-[11px] text-[#D53E0F] rounded-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isSigningIn}
            className="w-full inline-flex items-center justify-center gap-3 bg-[#5E0006] hover:bg-[#9B0F06] disabled:opacity-60 text-[#FAF8F3] py-3.5 px-5 text-xs font-semibold uppercase tracking-widest rounded-xs transition-colors shadow-xs cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>{isSigningIn ? 'Signing in...' : 'Sign in with Google'}</span>
          </button>

          <div className="text-center pt-3 border-t border-[#EED9B9]/60 space-y-2">
            <p className="text-[11px] text-[#77716B]">
              Access is enforced by Firebase Authentication and Firestore Security Rules.
            </p>
            <a
              href="/"
              className="inline-block text-[11px] uppercase tracking-wider text-[#5E0006] hover:underline font-medium"
            >
              ← Return to Storefront
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#FFFFFF] border-2 border-[#D53E0F] p-8 shadow-xl rounded-xs space-y-5 text-center">
          <div className="w-14 h-14 bg-[#D53E0F]/10 text-[#D53E0F] rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="font-editorial text-2xl font-medium text-[#252321]">
              Access Denied
            </h1>
            <p className="text-xs text-[#77716B] leading-relaxed">
              The account <strong className="text-[#252321]">{authUser.email}</strong> is not authorized to access the AMINZADA CARPETS Admin Portal.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full bg-[#5E0006] hover:bg-[#9B0F06] text-[#FAF8F3] py-3 text-xs font-semibold uppercase tracking-widest rounded-xs transition-colors cursor-pointer"
            >
              Sign Out & Switch Account
            </button>
            <a
              href="/"
              className="w-full border border-[#EED9B9] text-[#252321] hover:text-[#5E0006] py-2.5 text-xs uppercase tracking-wider rounded-xs transition-colors"
            >
              Return to Storefront
            </a>
          </div>
        </div>
      </div>
    );
  }

  // ---------------- MAIN DASHBOARD ----------------
  return (
    <div className="min-h-screen bg-[#FAF8F3]">
      
      {/* Toast Feedback Notification */}
      {feedbackMessage && (
        <div
          className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xs shadow-lg text-xs font-medium transition-all ${
            feedbackMessage.type === 'success'
              ? 'bg-[#25D366] text-white'
              : 'bg-[#D53E0F] text-white'
          }`}
        >
          {feedbackMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedbackMessage.text}</span>
        </div>
      )}

      {/* Top Navbar */}
      <header className="bg-[#FFFFFF] border-b border-[#EED9B9] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            
            <div className="flex items-center gap-3">
              <img
                src={BUSINESS_CONFIG.logoUrl}
                alt="AMINZADA CARPETS"
                className="h-10 sm:h-12 w-auto object-contain"
              />
              <div>
                <span className="font-editorial text-lg sm:text-xl font-semibold text-[#5E0006] block leading-tight">
                  Admin Dashboard
                </span>
                <span className="text-[10px] uppercase tracking-wider text-[#77716B] hidden sm:block">
                  Live Catalog & Inquiries Manager
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-xs text-[#5E0006] border border-[#5E0006] hover:bg-[#5E0006] hover:text-[#FAF8F3] px-3 py-1.5 rounded-xs transition-colors font-medium"
              >
                <span>View Live Site</span>
                <ExternalLink className="w-3 h-3 ml-1.5" />
              </a>

              <button
                type="button"
                onClick={handleLogout}
                className="text-xs text-[#77716B] hover:text-[#D53E0F] p-2 flex items-center gap-1 transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Navigation Tabs Bar */}
      <div className="bg-[#FFFFFF] border-b border-[#EED9B9] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-2 sm:space-x-8 overflow-x-auto py-2">
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`flex items-center gap-2 py-2 px-3 text-xs uppercase tracking-wider font-semibold border-b-2 whitespace-nowrap transition-colors ${
                activeTab === 'products'
                  ? 'border-[#5E0006] text-[#5E0006]'
                  : 'border-transparent text-[#77716B] hover:text-[#252321]'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Carpets Catalog ({products.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('collections')}
              className={`flex items-center gap-2 py-2 px-3 text-xs uppercase tracking-wider font-semibold border-b-2 whitespace-nowrap transition-colors ${
                activeTab === 'collections'
                  ? 'border-[#5E0006] text-[#5E0006]'
                  : 'border-transparent text-[#77716B] hover:text-[#252321]'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Collections ({collections.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('inquiries')}
              className={`flex items-center gap-2 py-2 px-3 text-xs uppercase tracking-wider font-semibold border-b-2 whitespace-nowrap transition-colors ${
                activeTab === 'inquiries'
                  ? 'border-[#5E0006] text-[#5E0006]'
                  : 'border-transparent text-[#77716B] hover:text-[#252321]'
              }`}
            >
              <Inbox className="w-4 h-4" />
              <span>Customer Inquiries ({inquiries.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-2 py-2 px-3 text-xs uppercase tracking-wider font-semibold border-b-2 whitespace-nowrap transition-colors ${
                activeTab === 'settings'
                  ? 'border-[#5E0006] text-[#5E0006]'
                  : 'border-transparent text-[#77716B] hover:text-[#252321]'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Store & Hero</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('sync')}
              className={`flex items-center gap-2 py-2 px-3 text-xs uppercase tracking-wider font-semibold border-b-2 whitespace-nowrap transition-colors ${
                activeTab === 'sync'
                  ? 'border-[#5E0006] text-[#5E0006]'
                  : 'border-transparent text-[#77716B] hover:text-[#252321]'
              }`}
            >
              <RefreshCw className="w-4 h-4" />
              <span>Cloud Sync</span>
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* ================= TAB 1: PRODUCTS ================= */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            
            {/* Header Action Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-[#FFFFFF] p-4 sm:p-5 border border-[#EED9B9] rounded-xs shadow-xs">
              
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#77716B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search carpet name, SKU, or collection..."
                    className="w-full bg-[#FAF8F3] border border-[#EED9B9] pl-9 pr-3 py-2 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#77716B] hover:text-[#252321]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <select
                  value={selectedCollectionFilter}
                  onChange={(e) => setSelectedCollectionFilter(e.target.value)}
                  className="bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                >
                  <option value="all">All Collections</option>
                  {collections.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={openAddProductModal}
                className="inline-flex items-center justify-center bg-[#5E0006] hover:bg-[#9B0F06] text-[#FAF8F3] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-xs transition-colors shadow-xs"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                <span>Add New Carpet</span>
              </button>

            </div>

            {/* Catalog Health & Quick Filter Bar */}
            <div className="bg-[#FFFFFF] border border-[#EED9B9] rounded-xs p-4 space-y-3 shadow-xs">
              <div className="flex flex-wrap items-center gap-2">
                {([
                  { key: 'all', label: `All (${catalogHealth.total})`, activeClass: 'bg-[#5E0006] text-[#FAF8F3] border-[#5E0006]' },
                  { key: 'published', label: `Live (${catalogHealth.published})`, activeClass: 'bg-[#252321] text-[#FAF8F3] border-[#252321]' },
                  { key: 'drafts', label: `Drafts (${catalogHealth.drafts})`, activeClass: 'bg-[#77716B] text-white border-[#77716B]' },
                  { key: 'placeholders', label: `Needs Photos (${catalogHealth.missingSomePhotos})`, activeClass: 'bg-[#D53E0F] text-white border-[#D53E0F]' },
                  { key: 'duplicates', label: `Duplicates (${catalogHealth.duplicateIds.size})`, activeClass: 'bg-[#9B0F06] text-white border-[#9B0F06]' },
                ] as const).map((chip) => {
                  const isActive = productHealthFilter === chip.key;
                  return (
                    <button
                      key={chip.key}
                      type="button"
                      onClick={() => setProductHealthFilter(chip.key)}
                      aria-pressed={isActive}
                      className={`px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider border rounded-xs transition-colors cursor-pointer ${
                        isActive
                          ? chip.activeClass
                          : 'bg-[#FAF8F3] text-[#252321] border-[#EED9B9] hover:border-[#5E0006]'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>

              {(catalogHealth.duplicateIds.size > 0 || catalogHealth.missingSomePhotos > 0) && (
                <div className="flex items-start gap-2.5 bg-[#FAF8F3] border border-[#D53E0F]/30 px-3.5 py-2.5 rounded-xs text-[11px] text-[#252321]">
                  <AlertCircle className="w-4 h-4 text-[#D53E0F] shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <strong>Catalog Health Check:</strong>{' '}
                    {catalogHealth.duplicateIds.size > 0 && (
                      <span>
                        Found <strong>{catalogHealth.duplicateIds.size}</strong> rugs sharing a duplicate name or SKU
                        {catalogHealth.missingSomePhotos > 0 ? ', and ' : '. '}
                      </span>
                    )}
                    {catalogHealth.missingSomePhotos > 0 && (
                      <span>
                        <strong>{catalogHealth.missingSomePhotos}</strong> rugs still contain placeholder artwork in one or more photo slots.
                      </span>
                    )}{' '}
                    Nothing was auto-deleted — tap a filter above to review, hide as Draft, or replace photos.
                  </p>
                </div>
              )}
            </div>

            {/* Products List / Grid */}
            {filteredProducts.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#EED9B9] p-12 text-center space-y-4 rounded-xs">
                <ShoppingBag className="w-12 h-12 text-[#EED9B9] mx-auto" />
                <h3 className="font-editorial text-xl text-[#252321]">No carpets match your filter</h3>
                <p className="text-xs text-[#77716B]">Try adjusting your search query, collection filter, or health filter.</p>
                <div className="flex flex-wrap items-center justify-center gap-4">
                  {productHealthFilter !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setProductHealthFilter('all')}
                      className="inline-flex items-center text-xs font-semibold uppercase tracking-wider text-[#252321] border-b border-[#252321] pb-1 cursor-pointer"
                    >
                      Show All Carpets
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={openAddProductModal}
                    className="inline-flex items-center text-xs font-semibold uppercase tracking-wider text-[#5E0006] border-b border-[#5E0006] pb-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    <span>Create a New Carpet</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((prod) => {
                  const frontImage = prod.images.find((i) => i.role === 'front')?.url || prod.images[0]?.url;
                  const availability = getAvailabilityBadge(prod.availabilityStatus);
                  const isDraft = prod.published === false;
                  const isDuplicate = catalogHealth.duplicateIds.has(prod.id);
                  const placeholderCount = getPlaceholderPhotoCount(prod);

                  return (
                    <div
                      key={prod.id}
                      className={`bg-[#FFFFFF] border rounded-xs overflow-hidden shadow-xs hover:border-[#5E0006] transition-colors flex flex-col justify-between ${
                        isDraft ? 'border-[#77716B]/50 opacity-90' : 'border-[#EED9B9]'
                      }`}
                    >
                      <div>
                        {/* Image Preview with Badges */}
                        <div className="relative aspect-4/3 bg-[#FAF8F3] overflow-hidden border-b border-[#EED9B9]">
                          <img
                            src={frontImage}
                            alt={prod.name}
                            className={`w-full h-full object-cover ${availability.isSold || isDraft ? 'opacity-70 grayscale-[25%]' : ''}`}
                            loading="lazy"
                          />
                          <div className="absolute top-2 left-2 flex flex-wrap gap-1 max-w-[78%]">
                            {isDraft && (
                              <span className="text-[10px] uppercase tracking-wider font-semibold bg-[#77716B] text-white px-2 py-0.5 rounded-xs inline-flex items-center gap-1">
                                <EyeOff className="w-2.5 h-2.5" />
                                Draft
                              </span>
                            )}
                            <span className="text-[10px] uppercase tracking-wider font-semibold bg-[#252321]/90 text-white px-2 py-0.5 rounded-xs backdrop-blur-xs">
                              {prod.collectionName}
                            </span>
                            <span
                              className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-xs ${availability.badgeClass}`}
                            >
                              {availability.label}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleFeatured(prod)}
                            title={prod.featured ? 'Remove from Homepage Featured' : 'Pin to Homepage Featured'}
                            aria-label={prod.featured ? `Unfeature ${prod.name}` : `Feature ${prod.name} on homepage`}
                            aria-pressed={prod.featured === true}
                            className={`absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center shadow-xs transition-colors cursor-pointer ${
                              prod.featured
                                ? 'bg-[#5E0006] text-[#EED9B9]'
                                : 'bg-[#FFFFFF]/90 text-[#77716B] hover:text-[#5E0006]'
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 ${prod.featured ? 'fill-current' : ''}`} />
                          </button>
                          <span className="absolute bottom-2 right-2 text-[10px] font-mono bg-[#FFFFFF]/90 border border-[#EED9B9] px-1.5 py-0.5 rounded-xs text-[#252321]">
                            SKU: {prod.sku}
                          </span>
                        </div>

                        {/* Carpet Information */}
                        <div className="p-4 space-y-2">
                          <h3 className="font-editorial text-lg text-[#252321] font-medium line-clamp-1">
                            {prod.name}
                          </h3>
                          <p className="text-xs text-[#77716B] line-clamp-2 leading-relaxed">
                            {prod.shortDescription}
                          </p>

                          {(isDuplicate || placeholderCount > 0) && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {isDuplicate && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider bg-[#9B0F06]/10 border border-[#9B0F06]/30 text-[#9B0F06] px-2 py-0.5 rounded-xs">
                                  <Copy className="w-2.5 h-2.5" />
                                  Duplicate
                                </span>
                              )}
                              {placeholderCount > 0 && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider bg-[#D53E0F]/10 border border-[#D53E0F]/30 text-[#D53E0F] px-2 py-0.5 rounded-xs">
                                  <ImageOff className="w-2.5 h-2.5" />
                                  {placeholderCount}/4 Placeholder
                                </span>
                              )}
                            </div>
                          )}

                          <div className="pt-2 border-t border-[#FAF8F3] flex flex-wrap gap-1">
                            {prod.availableSizes.slice(0, 2).map((s, idx) => (
                              <span key={idx} className="text-[10px] bg-[#FAF8F3] border border-[#EED9B9] text-[#252321] px-2 py-0.5 rounded-xs">
                                {s}
                              </span>
                            ))}
                            {prod.availableSizes.length > 2 && (
                              <span className="text-[10px] text-[#77716B] self-center">
                                +{prod.availableSizes.length - 2} more sizes
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Card Actions */}
                      <div className="p-3 bg-[#FAF8F3] border-t border-[#EED9B9] flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <a
                            href={`/products/${prod.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-[#77716B] hover:text-[#5E0006] flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Preview</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => handleTogglePublished(prod)}
                            title={isDraft ? 'Publish live to storefront' : 'Hide from storefront (save as Draft)'}
                            className={`inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded-xs border transition-colors cursor-pointer ${
                              isDraft
                                ? 'bg-[#FFFFFF] border-[#77716B]/50 text-[#77716B] hover:border-[#5E0006] hover:text-[#5E0006]'
                                : 'bg-[#25D366]/10 border-[#25D366]/40 text-[#15803d] hover:bg-[#FAF8F3] hover:text-[#77716B]'
                            }`}
                          >
                            {isDraft ? (
                              <>
                                <EyeOff className="w-3 h-3" />
                                <span>Draft</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Live</span>
                              </>
                            )}
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditProductModal(prod)}
                            className="inline-flex items-center text-xs text-[#5E0006] hover:bg-[#EED9B9]/30 p-1.5 rounded-xs transition-colors font-medium cursor-pointer"
                          >
                            <Edit className="w-3.5 h-3.5 mr-1" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(prod.id, prod.name)}
                            className="inline-flex items-center text-xs text-[#D53E0F] hover:bg-[#D53E0F]/10 p-1.5 rounded-xs transition-colors cursor-pointer"
                            aria-label={`Delete ${prod.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}

        {/* ================= TAB 2: COLLECTIONS ================= */}
        {activeTab === 'collections' && (
          <div className="space-y-6">
            <div className="bg-[#FFFFFF] p-5 border border-[#EED9B9] rounded-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-editorial text-2xl text-[#252321] font-medium">Design Collections</h2>
                <p className="text-xs text-[#77716B]">Create, edit, or update carpet collections and banner cover photographs.</p>
              </div>
              <button
                type="button"
                onClick={openAddCollectionModal}
                className="inline-flex items-center justify-center bg-[#5E0006] hover:bg-[#9B0F06] text-[#FAF8F3] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-xs transition-colors shadow-xs"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                <span>Add New Collection</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {collections.map((col) => {
                const count = products.filter((p) => p.collectionId === col.id).length;

                return (
                  <div key={col.id} className="bg-[#FFFFFF] border border-[#EED9B9] rounded-xs overflow-hidden shadow-xs flex flex-col">
                    <div className="relative aspect-16/9 bg-[#FAF8F3] overflow-hidden border-b border-[#EED9B9]">
                      <img src={col.coverImage} alt={col.name} className="w-full h-full object-cover" />
                      <div className="absolute top-2 left-2 bg-[#5E0006] text-[#FAF8F3] text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-xs">
                        {count} Rugs Linked
                      </div>
                    </div>

                    <div className="p-4 space-y-2 flex-1">
                      <h3 className="font-editorial text-xl text-[#252321] font-medium">{col.name}</h3>
                      <p className="text-xs text-[#77716B] line-clamp-2 leading-relaxed">{col.description}</p>
                    </div>

                    <div className="p-3 bg-[#FAF8F3] border-t border-[#EED9B9] flex items-center justify-between text-xs">
                      <a
                        href={`/collections/${col.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#5E0006] hover:underline flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Public Page</span>
                      </a>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditCollectionModal(col)}
                          className="inline-flex items-center text-xs text-[#5E0006] hover:bg-[#EED9B9]/30 p-1.5 rounded-xs transition-colors font-medium"
                        >
                          <Edit className="w-3.5 h-3.5 mr-1" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCollection(col.id, col.name)}
                          className="inline-flex items-center text-xs text-[#D53E0F] hover:bg-[#D53E0F]/10 p-1.5 rounded-xs transition-colors"
                          title="Delete Collection"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= TAB 3: INQUIRIES ================= */}
        {activeTab === 'inquiries' && (
          <div className="space-y-6">
            <div className="bg-[#FFFFFF] p-5 border border-[#EED9B9] rounded-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-editorial text-2xl text-[#252321] font-medium">Customer Quote Requests & Leads</h2>
                  <p className="text-xs text-[#77716B]">Track status, save private notes, and export leads from quote, contact, and wholesale forms.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => downloadInquiriesCsv(filteredInquiries)}
                    disabled={filteredInquiries.length === 0}
                    className="inline-flex items-center text-xs bg-[#FAF8F3] border border-[#EED9B9] hover:border-[#5E0006] text-[#252321] px-3 py-1.5 rounded-xs transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 mr-1.5 text-[#5E0006]" />
                    <span>Export CSV ({filteredInquiries.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={loadData}
                    className="text-xs text-[#5E0006] border border-[#5E0006] px-3 py-1.5 rounded-xs hover:bg-[#5E0006] hover:text-white transition-colors cursor-pointer"
                  >
                    Refresh Inbox
                  </button>
                </div>
              </div>

              {/* Status Pipeline Filter Chips */}
              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#FAF8F3]">
                <button
                  type="button"
                  onClick={() => setInquiryStatusFilter('all')}
                  className={`px-3 py-1 text-[11px] uppercase tracking-wider font-semibold rounded-xs border transition-colors cursor-pointer ${
                    inquiryStatusFilter === 'all'
                      ? 'bg-[#5E0006] text-[#FAF8F3] border-[#5E0006]'
                      : 'bg-[#FAF8F3] text-[#77716B] border-[#EED9B9] hover:border-[#5E0006]'
                  }`}
                >
                  All ({inquiries.length})
                </button>
                {INQUIRY_STATUS_OPTIONS.map((opt) => {
                  const count = inquiries.filter((i) => i.status === opt.value).length;
                  const active = inquiryStatusFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setInquiryStatusFilter(opt.value)}
                      className={`px-3 py-1 text-[11px] uppercase tracking-wider font-semibold rounded-xs border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#5E0006] text-[#FAF8F3] border-[#5E0006]'
                          : 'bg-[#FAF8F3] text-[#77716B] border-[#EED9B9] hover:border-[#5E0006]'
                      }`}
                    >
                      {opt.label} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredInquiries.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#EED9B9] p-12 text-center space-y-3 rounded-xs">
                <Inbox className="w-12 h-12 text-[#EED9B9] mx-auto" />
                <h3 className="font-editorial text-xl text-[#252321]">
                  {inquiryStatusFilter === 'all' ? 'Your inquiry inbox is clear' : `No "${inquiryStatusFilter}" inquiries`}
                </h3>
                <p className="text-xs text-[#77716B]">
                  {inquiryStatusFilter === 'all'
                    ? 'New quote requests, contact messages, and wholesale leads will appear here automatically.'
                    : 'Switch filter above to view inquiries in other pipeline stages.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredInquiries.map((inq) => {
                  const statusMeta =
                    INQUIRY_STATUS_OPTIONS.find((o) => o.value === inq.status) || INQUIRY_STATUS_OPTIONS[0];
                  const isBusy = savingInquiryId === inq.id;
                  const draftNote = notesDrafts[inq.id] ?? inq.adminNotes ?? '';
                  const noteDirty = draftNote !== (inq.adminNotes || '');

                  return (
                    <div key={inq.id} className="bg-[#FFFFFF] border border-[#EED9B9] p-5 rounded-xs shadow-xs space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#FAF8F3] pb-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-editorial text-lg text-[#252321] font-medium">{inq.fullName}</h4>
                            <span className="text-[10px] uppercase tracking-wider font-semibold bg-[#FAF8F3] border border-[#EED9B9] text-[#5E0006] px-2 py-0.5 rounded-xs">
                              {inq.type}
                            </span>
                            <span className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-xs ${statusMeta.badgeClass}`}>
                              {statusMeta.label}
                            </span>
                          </div>
                          <p className="text-xs text-[#77716B] mt-0.5">{new Date(inq.createdAt).toLocaleString()}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <label className="sr-only" htmlFor={`inq-status-${inq.id}`}>
                            Status for {inq.fullName}
                          </label>
                          <select
                            id={`inq-status-${inq.id}`}
                            value={inq.status}
                            disabled={isBusy}
                            onChange={(e) => handleUpdateInquiryStatus(inq.id, e.target.value as InquiryStatus)}
                            className="bg-[#FAF8F3] border border-[#EED9B9] px-2.5 py-1.5 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                          >
                            {INQUIRY_STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>

                          {inq.phoneOrWhatsApp && (
                            <a
                              href={`https://wa.me/${inq.phoneOrWhatsApp.replace(/[^\d]/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center bg-[#25D366] hover:bg-[#20ba59] text-white px-3 py-1.5 text-xs font-semibold rounded-xs shadow-xs"
                            >
                              <MessageCircle className="w-3.5 h-3.5 mr-1" />
                              <span>WhatsApp</span>
                            </a>
                          )}

                          <a
                            href={`mailto:${inq.email}`}
                            className="inline-flex items-center bg-[#5E0006] hover:bg-[#9B0F06] text-white px-3 py-1.5 text-xs font-semibold rounded-xs"
                          >
                            <Mail className="w-3.5 h-3.5 mr-1" />
                            <span>Email</span>
                          </a>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDeleteInquiry(inq.id, inq.fullName)}
                            aria-label={`Delete inquiry from ${inq.fullName}`}
                            title="Delete Inquiry"
                            className="inline-flex items-center text-[#D53E0F] hover:bg-[#D53E0F]/10 p-1.5 rounded-xs transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div>
                          <span className="text-[#77716B] block">Product / SKU:</span>
                          <span className="font-medium text-[#252321]">{inq.productName || 'General Inquiry'} {inq.sku && `(${inq.sku})`}</span>
                        </div>
                        <div>
                          <span className="text-[#77716B] block">Requested Dimensions:</span>
                          <span className="font-medium text-[#252321]">{inq.selectedSize || 'To be confirmed'}</span>
                        </div>
                        <div>
                          <span className="text-[#77716B] block">Client Contact:</span>
                          <span className="font-medium text-[#252321] break-all">{inq.email} {inq.phoneOrWhatsApp && `• ${inq.phoneOrWhatsApp}`}</span>
                        </div>
                      </div>

                      {inq.message && (
                        <div className="p-3 bg-[#FAF8F3] border border-[#EED9B9] rounded-xs text-xs text-[#252321] whitespace-pre-wrap">
                          {inq.message}
                        </div>
                      )}

                      {/* Private Admin Notes */}
                      <div className="pt-3 border-t border-[#FAF8F3] space-y-2">
                        <label
                          htmlFor={`inq-notes-${inq.id}`}
                          className="block text-[10px] uppercase tracking-wider text-[#77716B] font-semibold"
                        >
                          Private Admin Notes
                        </label>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <textarea
                            id={`inq-notes-${inq.id}`}
                            rows={2}
                            value={draftNote}
                            onChange={(e) =>
                              setNotesDrafts((prev) => ({ ...prev, [inq.id]: e.target.value }))
                            }
                            placeholder="Record quoted price, follow-up date, shipping details..."
                            className="flex-1 bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                          />
                          <button
                            type="button"
                            disabled={isBusy || !noteDirty}
                            onClick={() => handleSaveInquiryNotes(inq.id)}
                            className="inline-flex items-center justify-center bg-[#5E0006] hover:bg-[#9B0F06] disabled:opacity-40 text-[#FAF8F3] px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-xs transition-colors shrink-0 cursor-pointer"
                          >
                            <Save className="w-3.5 h-3.5 mr-1.5" />
                            <span>Save Notes</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 4: STORE SETTINGS & HERO EDITOR ================= */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#EED9B9] pb-4">
              <div>
                <span className="text-xs uppercase tracking-widest text-[#D53E0F] font-semibold">
                  Live Storefront Control
                </span>
                <h2 className="font-editorial text-2xl sm:text-3xl text-[#252321] font-medium mt-0.5">
                  Contact Info & Homepage Hero
                </h2>
                <p className="text-xs text-[#77716B] mt-1">
                  Changes apply immediately across the Header, Footer, WhatsApp inquiry buttons, Contact page, and Homepage hero banner.
                </p>
              </div>
              <button
                type="submit"
                disabled={isSavingSettings}
                className="inline-flex items-center justify-center bg-[#5E0006] hover:bg-[#9B0F06] disabled:opacity-50 text-[#FAF8F3] px-6 py-3 text-xs font-semibold uppercase tracking-widest rounded-xs transition-colors shadow-xs cursor-pointer shrink-0"
              >
                <Save className="w-4 h-4 mr-2" />
                <span>{isSavingSettings ? 'Saving...' : 'Save Store & Hero'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Contact & Social Card */}
              <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#EED9B9] p-6 rounded-xs space-y-4">
                <h3 className="font-editorial text-xl font-medium text-[#252321] border-b border-[#FAF8F3] pb-2">
                  Contact & Social Details
                </h3>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#252321] font-semibold mb-1">
                    WhatsApp Number (Display & Link) <span className="text-[#D53E0F]">*</span>
                  </label>
                  <input
                    type="text"
                    value={settingsForm.whatsappDisplay}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSettingsForm((prev) => ({
                        ...prev,
                        whatsappDisplay: val,
                        whatsappDigits: val.replace(/[^\d]/g, ''),
                      }));
                    }}
                    placeholder="+93 78 196 4444"
                    className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                  />
                  <p className="text-[10px] text-[#77716B] mt-1 font-mono">
                    wa.me link: https://wa.me/{(settingsForm.whatsappDigits || settingsForm.whatsappDisplay).replace(/[^\d]/g, '') || '...'}
                  </p>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#252321] font-semibold mb-1">
                    Telephone Number
                  </label>
                  <input
                    type="text"
                    value={settingsForm.telephoneDisplay}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSettingsForm((prev) => ({
                        ...prev,
                        telephoneDisplay: val,
                        telephoneDial: val.replace(/[^+\d]/g, ''),
                      }));
                    }}
                    placeholder="+93 78 642 4295"
                    className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#252321] font-semibold mb-1">
                    Business Email <span className="text-[#D53E0F]">*</span>
                  </label>
                  <input
                    type="email"
                    value={settingsForm.email}
                    onChange={(e) => setSettingsForm((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="info@example.com"
                    className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                  />
                </div>

                <div className="pt-2 border-t border-[#FAF8F3] space-y-3">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#252321] font-semibold mb-1">
                      Instagram URL
                    </label>
                    <input
                      type="url"
                      value={settingsForm.instagramUrl || ''}
                      onChange={(e) => setSettingsForm((prev) => ({ ...prev, instagramUrl: e.target.value }))}
                      placeholder="https://www.instagram.com/..."
                      className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#252321] font-semibold mb-1">
                      Facebook URL
                    </label>
                    <input
                      type="url"
                      value={settingsForm.facebookUrl || ''}
                      onChange={(e) => setSettingsForm((prev) => ({ ...prev, facebookUrl: e.target.value }))}
                      placeholder="https://www.facebook.com/..."
                      className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                    />
                  </div>
                </div>
              </div>

              {/* Homepage Hero Editor Card */}
              <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#EED9B9] p-6 rounded-xs space-y-5">
                <div className="flex items-center justify-between border-b border-[#FAF8F3] pb-2">
                  <h3 className="font-editorial text-xl font-medium text-[#252321]">
                    Homepage Hero Banner
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        ...DEFAULT_HERO_SETTINGS,
                      }))
                    }
                    className="text-[10px] uppercase tracking-wider text-[#77716B] hover:text-[#5E0006] underline cursor-pointer"
                  >
                    Reset Hero Defaults
                  </button>
                </div>

                {/* Live Mini Preview */}
                <div className="bg-[#FAF8F3] border border-[#EED9B9] p-4 rounded-xs grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  <div className="sm:col-span-7 space-y-1.5">
                    <span className="inline-block text-[9px] uppercase tracking-widest text-[#5E0006] font-semibold border border-[#EED9B9] bg-[#FFFFFF] px-2 py-0.5">
                      {settingsForm.heroEyebrow || DEFAULT_HERO_SETTINGS.heroEyebrow}
                    </span>
                    <p className="font-editorial text-xl leading-tight text-[#252321] font-medium">
                      {settingsForm.heroHeading || DEFAULT_HERO_SETTINGS.heroHeading}{' '}
                      <span className="italic font-normal text-[#5E0006]">
                        {settingsForm.heroHeadingAccent || DEFAULT_HERO_SETTINGS.heroHeadingAccent}
                      </span>
                    </p>
                    <p className="text-[10px] text-[#77716B] line-clamp-2">
                      {settingsForm.heroSubheading || DEFAULT_HERO_SETTINGS.heroSubheading}
                    </p>
                    <div className="flex gap-2 pt-1">
                      <span className="bg-[#5E0006] text-[#FAF8F3] text-[9px] uppercase tracking-wider px-2.5 py-1">
                        {settingsForm.heroPrimaryCtaLabel || DEFAULT_HERO_SETTINGS.heroPrimaryCtaLabel}
                      </span>
                      <span className="bg-[#FFFFFF] border border-[#EED9B9] text-[#252321] text-[9px] uppercase tracking-wider px-2.5 py-1">
                        {settingsForm.heroSecondaryCtaLabel || DEFAULT_HERO_SETTINGS.heroSecondaryCtaLabel}
                      </span>
                    </div>
                  </div>
                  <div className="sm:col-span-5">
                    <div className="aspect-[4/3] overflow-hidden border border-[#5E0006] bg-[#FFFFFF] p-1">
                      <img
                        src={settingsForm.heroImageUrl || DEFAULT_HERO_SETTINGS.heroImageUrl}
                        alt="Hero Banner Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] uppercase tracking-wider text-[#252321] font-semibold mb-1">
                      Top Eyebrow & Brand Bar Text
                    </label>
                    <input
                      type="text"
                      value={settingsForm.heroEyebrow || ''}
                      onChange={(e) => setSettingsForm((prev) => ({ ...prev, heroEyebrow: e.target.value }))}
                      className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#252321] font-semibold mb-1">
                      Hero Heading (Line 1)
                    </label>
                    <input
                      type="text"
                      value={settingsForm.heroHeading || ''}
                      onChange={(e) => setSettingsForm((prev) => ({ ...prev, heroHeading: e.target.value }))}
                      className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#252321] font-semibold mb-1">
                      Hero Accent Line (Italic Burgundy)
                    </label>
                    <input
                      type="text"
                      value={settingsForm.heroHeadingAccent || ''}
                      onChange={(e) => setSettingsForm((prev) => ({ ...prev, heroHeadingAccent: e.target.value }))}
                      className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] uppercase tracking-wider text-[#252321] font-semibold mb-1">
                      Hero Subheading
                    </label>
                    <textarea
                      rows={3}
                      value={settingsForm.heroSubheading || ''}
                      onChange={(e) => setSettingsForm((prev) => ({ ...prev, heroSubheading: e.target.value }))}
                      className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#252321] font-semibold mb-1">
                      Primary Button Label
                    </label>
                    <input
                      type="text"
                      value={settingsForm.heroPrimaryCtaLabel || ''}
                      onChange={(e) => setSettingsForm((prev) => ({ ...prev, heroPrimaryCtaLabel: e.target.value }))}
                      className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#252321] font-semibold mb-1">
                      Secondary Button Label
                    </label>
                    <input
                      type="text"
                      value={settingsForm.heroSecondaryCtaLabel || ''}
                      onChange={(e) => setSettingsForm((prev) => ({ ...prev, heroSecondaryCtaLabel: e.target.value }))}
                      className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                    />
                  </div>

                  <div className="sm:col-span-2 space-y-2">
                    <label className="block text-[11px] uppercase tracking-wider text-[#252321] font-semibold">
                      Hero Showcase Image
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={settingsForm.heroImageUrl || ''}
                        onChange={(e) => setSettingsForm((prev) => ({ ...prev, heroImageUrl: e.target.value }))}
                        placeholder="/assets/... or https://..."
                        className="flex-1 bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                      />
                      <label className="inline-flex items-center justify-center gap-1.5 bg-[#FAF8F3] hover:bg-[#EED9B9]/40 border border-[#EED9B9] text-[#5E0006] px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-xs cursor-pointer shrink-0">
                        <Camera className="w-3.5 h-3.5" />
                        <span>{isUploadingHero ? 'Uploading...' : 'Upload Photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleHeroImageUpload(file);
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* ================= TAB 5: CLOUD SYNC & TOOLS ================= */}
        {activeTab === 'sync' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="bg-[#FFFFFF] border-2 border-[#5E0006] p-6 sm:p-8 rounded-xs space-y-6 shadow-md">
              <div className="space-y-2">
                <span className="text-xs uppercase tracking-widest text-[#D53E0F] font-semibold">
                  Cloud Infrastructure
                </span>
                <h2 className="font-editorial text-2xl sm:text-3xl text-[#252321] font-medium">
                  Cloud Database Sync
                </h2>
                <p className="text-xs text-[#77716B] leading-relaxed">
                  Your store is connected to Firebase Firestore and secured with verified Google Sign-In admin rules. Click below to synchronize all initial carpet collections and designs into your live database if needed.
                </p>
              </div>

              <div className="p-4 bg-[#FAF8F3] border border-[#EED9B9] rounded-xs space-y-2 text-xs">
                <div className="flex items-center gap-2 text-[#252321]">
                  <CheckCircle2 className="w-4 h-4 text-[#25D366]" />
                  <span className="font-medium">Firebase Firestore Connected</span>
                </div>
                <div className="flex items-center gap-2 text-[#252321]">
                  <CheckCircle2 className="w-4 h-4 text-[#25D366]" />
                  <span className="font-medium">Google-Restricted Admin Security Active</span>
                </div>
                <div className="flex items-center gap-2 text-[#252321]">
                  <CheckCircle2 className="w-4 h-4 text-[#25D366]" />
                  <span className="font-medium">Mobile Gallery & Camera Upload Active</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSeedCatalogToCloud}
                disabled={isSaving}
                className="w-full inline-flex items-center justify-center bg-[#5E0006] hover:bg-[#9B0F06] text-[#FAF8F3] py-3 text-xs font-semibold uppercase tracking-widest rounded-xs transition-colors shadow-xs disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isSaving ? 'animate-spin' : ''}`} />
                <span>{isSaving ? 'Syncing...' : 'Sync Catalog to Cloud Database'}</span>
              </button>
            </div>
          </div>
        )}

      </main>

      {/* ================= MODAL: ADD / EDIT CARPET ================= */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#252321]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-[#FFFFFF] border-2 border-[#5E0006] w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-xs shadow-2xl p-6 sm:p-8 space-y-6">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#EED9B9] pb-4">
              <div>
                <h2 className="font-editorial text-2xl text-[#252321] font-semibold">
                  {editingProduct ? 'Edit Carpet Design' : 'Add New Carpet to Catalog'}
                </h2>
                <p className="text-xs text-[#77716B]">
                  Fill in the details below. Tap any camera icon to upload photos straight from your phone or laptop.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="p-2 text-[#77716B] hover:text-[#5E0006]"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-6">
              
              {/* Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#252321] font-semibold mb-1">
                    Carpet Name <span className="text-[#D53E0F]">*</span>
                  </label>
                  <input
                    type="text"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    placeholder="e.g. Sultan Gold Kazak Carpet"
                    className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3.5 py-2.5 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#252321] font-semibold mb-1">
                    Catalog SKU Code <span className="text-[#D53E0F]">*</span>
                  </label>
                  <input
                    type="text"
                    value={productForm.sku}
                    onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                    placeholder="e.g. AC-KAZ-004"
                    className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3.5 py-2.5 text-xs font-mono text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#252321] font-semibold mb-1">
                    Collection <span className="text-[#D53E0F]">*</span>
                  </label>
                  <select
                    value={productForm.collectionId}
                    onChange={(e) => setProductForm({ ...productForm, collectionId: e.target.value })}
                    className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3.5 py-2.5 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                  >
                    {collections.map((col) => (
                      <option key={col.id} value={col.id}>
                        {col.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#252321] font-semibold mb-1">
                    Availability Status
                  </label>
                  <select
                    value={productForm.availabilityStatus}
                    onChange={(e) => setProductForm({ ...productForm, availabilityStatus: e.target.value as AvailabilityStatus })}
                    className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3.5 py-2.5 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                  >
                    <option value="in_stock">In Stock (Ready to Deliver)</option>
                    <option value="upon_inquiry">Available Upon Inquiry</option>
                    <option value="made_to_order">Custom Made to Order</option>
                    <option value="reserved">Reserved</option>
                    <option value="sold">Sold</option>
                  </select>
                </div>

                <div className="sm:col-span-2 flex flex-col sm:flex-row gap-3">
                  <label className="inline-flex items-center gap-2.5 bg-[#FAF8F3] border border-[#EED9B9] px-3.5 py-2.5 rounded-xs cursor-pointer select-none flex-1">
                    <input
                      type="checkbox"
                      checked={productForm.published}
                      onChange={(e) => setProductForm({ ...productForm, published: e.target.checked })}
                      className="w-4 h-4 accent-[#5E0006]"
                    />
                    <span className="flex flex-col">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#252321]">
                        {productForm.published ? 'Published on Storefront' : 'Saved as Draft (Hidden)'}
                      </span>
                      <span className="text-[11px] text-[#77716B]">
                        Uncheck to hide unfinished rugs from shoppers
                      </span>
                    </span>
                  </label>

                  <label className="inline-flex items-center gap-2.5 bg-[#FAF8F3] border border-[#EED9B9] px-3.5 py-2.5 rounded-xs cursor-pointer select-none flex-1">
                    <input
                      type="checkbox"
                      checked={productForm.featured}
                      onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })}
                      className="w-4 h-4 accent-[#5E0006]"
                    />
                    <span className="flex flex-col">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#252321]">
                        Feature on Homepage
                      </span>
                      <span className="text-[11px] text-[#77716B]">
                        Pin this carpet to Featured Rugs
                      </span>
                    </span>
                  </label>
                </div>
              </div>

              {/* 4-PERSPECTIVE PHOTOS UPLOAD (Section 9 Compliance) */}
              <div className="space-y-3 pt-4 border-t border-[#EED9B9]">
                <div>
                  <h3 className="font-editorial text-lg text-[#5E0006] font-semibold">
                    4-Perspective Visual Inspection Photos
                  </h3>
                  <p className="text-xs text-[#77716B]">
                    Upload all 4 inspection perspectives. Tap any box on your phone to open your camera or gallery.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  
                  {/* 1. FRONT VIEW */}
                  {(['front', 'back', 'near', 'detail'] as const).map((role) => {
                    const labelMap = {
                      front: '1. Front Field',
                      back: '2. Reverse Weave',
                      near: '3. Near Pile',
                      detail: '4. Detail Motif'
                    };
                    const currentUrl = productForm.images[role];
                    const isUploading = uploadingImageRole === role;

                    return (
                      <div key={role} className="space-y-1.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#77716B] block">
                          {labelMap[role]}
                        </span>
                        
                        <label className="relative aspect-square border-2 border-dashed border-[#EED9B9] hover:border-[#5E0006] rounded-xs bg-[#FAF8F3] flex flex-col items-center justify-center p-2 cursor-pointer transition-colors overflow-hidden group">
                          {currentUrl ? (
                            <>
                              <img src={currentUrl} alt={role} className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[10px] font-semibold transition-opacity">
                                Tap to Replace
                              </div>
                            </>
                          ) : (
                            <div className="text-center space-y-1">
                              <Camera className="w-6 h-6 text-[#77716B] mx-auto group-hover:text-[#5E0006]" />
                              <span className="text-[10px] text-[#77716B] block group-hover:text-[#5E0006]">
                                {isUploading ? 'Uploading...' : 'Upload Photo'}
                              </span>
                            </div>
                          )}

                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={isUploading}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleImageFileUpload(role, file);
                            }}
                          />
                        </label>
                      </div>
                    );
                  })}

                </div>
              </div>

              {/* SIZES MANAGEMENT */}
              <div className="space-y-3 pt-4 border-t border-[#EED9B9]">
                <label className="block text-xs uppercase tracking-wider text-[#252321] font-semibold">
                  Available Proportions & Dimensions
                </label>
                
                <div className="flex flex-wrap gap-1.5">
                  {productForm.availableSizes.map((size) => (
                    <span
                      key={size}
                      className="inline-flex items-center gap-1.5 bg-[#FAF8F3] border border-[#EED9B9] text-[#252321] px-2.5 py-1 text-xs rounded-xs"
                    >
                      <span>{size}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSize(size)}
                        className="text-[#77716B] hover:text-[#D53E0F]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>

                {/* Quick Size Presets */}
                <div className="pt-2">
                  <span className="text-[10px] uppercase tracking-wider text-[#77716B] block mb-1">
                    Quick Add Common Rug Sizes:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      '4 x 6 ft (122 x 183 cm)',
                      '5 x 8 ft (152 x 244 cm)',
                      '6 x 9 ft (183 x 274 cm)',
                      '8 x 10 ft (244 x 305 cm)',
                      '9 x 12 ft (274 x 366 cm)',
                      '10 x 14 ft (305 x 427 cm)',
                      'Runner 2.5 x 10 ft (76 x 305 cm)'
                    ].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handleAddSizePreset(preset)}
                        className="text-[10px] bg-[#FFFFFF] border border-[#EED9B9] hover:border-[#5E0006] text-[#77716B] hover:text-[#5E0006] px-2 py-0.5 rounded-xs transition-colors"
                      >
                        + {preset.split('(')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Size Input */}
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={productForm.newSizeInput}
                    onChange={(e) => setProductForm({ ...productForm, newSizeInput: e.target.value })}
                    placeholder="Or type custom size (e.g. 12 x 15 ft)"
                    className="bg-[#FAF8F3] border border-[#EED9B9] px-3 py-1.5 text-xs text-[#252321] rounded-xs flex-1"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomSize}
                    className="bg-[#FAF8F3] border border-[#5E0006] text-[#5E0006] hover:bg-[#5E0006] hover:text-white px-3 py-1.5 text-xs font-semibold rounded-xs transition-colors"
                  >
                    Add Size
                  </button>
                </div>
              </div>

              {/* Descriptions */}
              <div className="space-y-4 pt-4 border-t border-[#EED9B9]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#FAF8F3] border border-[#EED9B9] px-3.5 py-2.5 rounded-xs">
                  <div className="text-[11px] text-[#6F6861]">
                    <span className="font-semibold text-[#252321]">AI Copy Assistant:</span> Draft storefront summary, story, pattern & palette from your photo and title.
                  </div>
                  <button
                    type="button"
                    disabled={aiGenerating}
                    onClick={handleGenerateWithAi}
                    className="inline-flex items-center justify-center gap-1.5 bg-[#5E0006] hover:bg-[#9B0F06] disabled:bg-[#C9BFA9] text-[#FAF8F3] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider rounded-xs transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    {aiGenerating ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Drafting…</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Generate Copy with AI</span>
                      </>
                    )}
                  </button>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#252321] font-semibold mb-1">
                    Short Description (Catalog Summary)
                  </label>
                  <input
                    type="text"
                    value={productForm.shortDescription}
                    onChange={(e) => setProductForm({ ...productForm, shortDescription: e.target.value })}
                    placeholder="Brief architectural overview for cards and listings..."
                    className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3.5 py-2.5 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#252321] font-semibold mb-1">
                    Full Editorial Story & Craft Description
                  </label>
                  <textarea
                    rows={4}
                    value={productForm.fullDescription}
                    onChange={(e) => setProductForm({ ...productForm, fullDescription: e.target.value })}
                    placeholder="Detailed craftsmanship narrative, history of the motif, and textural presence..."
                    className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3.5 py-2.5 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                  />
                </div>
              </div>

              {/* Technical Specifications */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#EED9B9]">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#77716B] font-semibold mb-1">
                    Pattern / Motif Style
                  </label>
                  <input
                    type="text"
                    value={productForm.pattern}
                    onChange={(e) => setProductForm({ ...productForm, pattern: e.target.value })}
                    className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#77716B] font-semibold mb-1">
                    Primary Colors (comma separated)
                  </label>
                  <input
                    type="text"
                    value={productForm.primaryColors}
                    onChange={(e) => setProductForm({ ...productForm, primaryColors: e.target.value })}
                    className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#77716B] font-semibold mb-1">
                    Materials
                  </label>
                  <input
                    type="text"
                    value={productForm.materials}
                    onChange={(e) => setProductForm({ ...productForm, materials: e.target.value })}
                    className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#77716B] font-semibold mb-1">
                    Quality / Knot Density
                  </label>
                  <input
                    type="text"
                    value={productForm.quality}
                    onChange={(e) => setProductForm({ ...productForm, quality: e.target.value })}
                    className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#77716B] font-semibold mb-1">
                    Pile Type / Height
                  </label>
                  <input
                    type="text"
                    value={productForm.pileType}
                    onChange={(e) => setProductForm({ ...productForm, pileType: e.target.value })}
                    className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#77716B] font-semibold mb-1">
                    Washing Type
                  </label>
                  <input
                    type="text"
                    value={productForm.washingType}
                    onChange={(e) => setProductForm({ ...productForm, washingType: e.target.value })}
                    className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs uppercase tracking-wider text-[#77716B] font-semibold mb-1">
                    Country of Origin
                  </label>
                  <input
                    type="text"
                    value={productForm.countryOfOrigin}
                    onChange={(e) => setProductForm({ ...productForm, countryOfOrigin: e.target.value })}
                    className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3 py-2 text-xs text-[#252321] rounded-xs"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-6 border-t border-[#EED9B9] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-5 py-2.5 text-xs text-[#77716B] hover:text-[#252321] font-semibold uppercase tracking-wider"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving || uploadingImageRole !== null}
                  className="bg-[#5E0006] hover:bg-[#9B0F06] text-[#FAF8F3] px-8 py-3 text-xs font-semibold uppercase tracking-widest rounded-xs transition-colors shadow-xs disabled:opacity-50"
                >
                  {uploadingImageRole !== null
                    ? 'Uploading Photo...'
                    : isSaving
                    ? productForm.published
                      ? 'Publishing...'
                      : 'Saving Draft...'
                    : editingProduct
                    ? productForm.published
                      ? 'Save Changes'
                      : 'Save Draft Changes'
                    : productForm.published
                    ? 'Publish Carpet to Live Site'
                    : 'Save Carpet as Draft'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT COLLECTION ================= */}
      {isCollectionModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#252321]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-[#FFFFFF] border-2 border-[#5E0006] w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-xs shadow-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-[#EED9B9] pb-4">
              <div>
                <h2 className="font-editorial text-2xl text-[#252321] font-semibold">
                  {editingCollection ? 'Edit Collection' : 'Add New Collection'}
                </h2>
                <p className="text-xs text-[#77716B]">
                  Update the collection title, editorial description, or cover photograph.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCollectionModalOpen(false)}
                className="p-2 text-[#77716B] hover:text-[#5E0006]"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSaveCollection} className="space-y-5">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#252321] font-semibold mb-1">
                  Collection Name <span className="text-[#D53E0F]">*</span>
                </label>
                <input
                  type="text"
                  value={collectionForm.name}
                  onChange={(e) => setCollectionForm({ ...collectionForm, name: e.target.value })}
                  placeholder="e.g. Royal Silk & Ghazni Wool"
                  className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3.5 py-2.5 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#252321] font-semibold mb-1">
                  Collection Description
                </label>
                <textarea
                  rows={3}
                  value={collectionForm.description}
                  onChange={(e) => setCollectionForm({ ...collectionForm, description: e.target.value })}
                  placeholder="Describe the heritage motifs and space character of this collection..."
                  className="w-full bg-[#FAF8F3] border border-[#EED9B9] px-3.5 py-2.5 text-xs text-[#252321] rounded-xs focus:outline-hidden focus:border-[#5E0006]"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs uppercase tracking-wider text-[#252321] font-semibold">
                  Collection Cover Photograph
                </label>
                <label className="relative block aspect-16/9 border-2 border-dashed border-[#EED9B9] hover:border-[#5E0006] rounded-xs bg-[#FAF8F3] cursor-pointer overflow-hidden group">
                  {collectionForm.coverImage ? (
                    <>
                      <img src={collectionForm.coverImage} alt="Collection Cover" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-semibold transition-opacity">
                        Tap to Replace Cover Image
                      </div>
                    </>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-4 space-y-1">
                      <Camera className="w-7 h-7 text-[#77716B]" />
                      <span className="text-xs text-[#77716B]">
                        {uploadingImageRole === 'collection-cover' ? 'Uploading...' : 'Tap to Upload Cover Photo'}
                      </span>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingImageRole === 'collection-cover'}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleCollectionCoverUpload(file);
                    }}
                  />
                </label>
              </div>

              <div className="pt-4 border-t border-[#EED9B9] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCollectionModalOpen(false)}
                  className="px-5 py-2.5 text-xs text-[#77716B] hover:text-[#252321] font-semibold uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || uploadingImageRole !== null}
                  className="bg-[#5E0006] hover:bg-[#9B0F06] text-[#FAF8F3] px-8 py-3 text-xs font-semibold uppercase tracking-widest rounded-xs transition-colors shadow-xs disabled:opacity-50"
                >
                  {uploadingImageRole === 'collection-cover'
                    ? 'Uploading Photo...'
                    : isSaving
                    ? 'Saving...'
                    : editingCollection
                    ? 'Save Collection'
                    : 'Publish Collection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
