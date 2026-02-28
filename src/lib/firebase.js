import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getAnalytics } from 'firebase/analytics';
import { getFirestore, collection, getDocs, doc, getDoc, query, where, orderBy, addDoc, Timestamp } from 'firebase/firestore';

import { CONFIG } from 'src/config-global';

// ----------------------------------------------------------------------

const isFirebase = CONFIG.auth.method === 'firebase';

// Initialize Firebase
export const firebaseApp = isFirebase ? initializeApp(CONFIG.firebase) : {};

// Initialize Analytics (only in production)
if (isFirebase && typeof window !== 'undefined') {
  getAnalytics(firebaseApp);
}

// Initialize Auth and Firestore
export const AUTH = isFirebase ? getAuth(firebaseApp) : {};
export const FIRESTORE = isFirebase ? getFirestore(firebaseApp) : {};

// Firestore database reference
export const db = FIRESTORE;

// Collection reference
export const BLOG_COLLECTION = 'blogs';
export const PROJECT_COLLECTION = 'projects';

// Blog Post Interface (JSDoc for JavaScript)
/**
 * @typedef {Object} BlogPost
 * @property {string} id
 * @property {string} title
 * @property {string} excerpt
 * @property {string} image
 * @property {string} category
 * @property {string} author
 * @property {string} date
 * @property {string} readTime
 * @property {string[]} tags
 * @property {string} content
 * @property {string} [status]
 * @property {boolean} [isDeleted]
 * @property {Date} [createdAt]
 */

// Get all blog posts
export const getAllBlogPosts = async () => {
  try {
    const blogCollection = collection(db, BLOG_COLLECTION);
    const blogQuery = query(blogCollection, orderBy('createdAt', 'desc'));
    const blogSnapshot = await getDocs(blogQuery);

    const blogs = [];
    blogSnapshot.forEach((docSnapshot) => {
      const data = docSnapshot.data();

      // Only include active and non-deleted posts
      if (data.status === 'active' && !data.isDeleted) {
        // Handle different date formats
        let formattedDate;
        if (data.date instanceof Timestamp) {
          formattedDate = data.date.toDate().toLocaleDateString();
        } else if (data.date instanceof Date) {
          formattedDate = data.date.toLocaleDateString();
        } else if (typeof data.date === 'string') {
          formattedDate = new Date(data.date).toLocaleDateString();
        } else {
          formattedDate = 'Unknown Date';
        }

        blogs.push({
          id: docSnapshot.id,
          title: data.title || '',
          excerpt: data.excerpt || '',
          image: data.image || 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=800',
          category: data.category || 'Uncategorized',
          author: data.author || 'Unknown Author',
          date: formattedDate,
          readTime: data.readTime || '5 min read',
          tags: data.tags || [],
          content: data.content || '',
          status: data.status,
          isDeleted: data.isDeleted
        });
      }
    });

    return blogs;
  } catch (error) {
    console.error('Error fetching blog posts:', error);
    return [];
  }
};

// Get single blog post by ID
export const getBlogPostById = async (id) => {
  try {
    const blogDoc = doc(db, BLOG_COLLECTION, id);
    const blogSnapshot = await getDoc(blogDoc);

    if (blogSnapshot.exists()) {
      const data = blogSnapshot.data();

      // Check if post is active and not deleted
      if (data.status === 'active' && !data.isDeleted) {
        // Handle different date formats
        let formattedDate;
        if (data.date instanceof Timestamp) {
          formattedDate = data.date.toDate().toLocaleDateString();
        } else if (data.date instanceof Date) {
          formattedDate = data.date.toLocaleDateString();
        } else if (typeof data.date === 'string') {
          formattedDate = new Date(data.date).toLocaleDateString();
        } else {
          formattedDate = 'Unknown Date';
        }

        return {
          id: blogSnapshot.id,
          title: data.title || '',
          excerpt: data.excerpt || '',
          image: data.image || 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=800',
          category: data.category || 'Uncategorized',
          author: data.author || 'Unknown Author',
          date: formattedDate,
          readTime: data.readTime || '5 min read',
          tags: data.tags || [],
          content: data.content || '',
          status: data.status,
          isDeleted: data.isDeleted
        };
      }
    }

    return null;
  } catch (error) {
    console.error('Error fetching blog post:', error);
    return null;
  }
};

// Get blog posts by category
export const getBlogPostsByCategory = async (category) => {
  try {
    const blogCollection = collection(db, BLOG_COLLECTION);
    const blogQuery = query(
      blogCollection,
      where('category', '==', category),
      where('status', '==', 'active'),
      where('isDeleted', '==', false),
      orderBy('createdAt', 'desc')
    );
    const blogSnapshot = await getDocs(blogQuery);

    const blogs = [];
    blogSnapshot.forEach((docSnapshot) => {
      const data = docSnapshot.data();

      // Handle different date formats
      let formattedDate;
      if (data.date instanceof Timestamp) {
        formattedDate = data.date.toDate().toLocaleDateString();
      } else if (data.date instanceof Date) {
        formattedDate = data.date.toLocaleDateString();
      } else if (typeof data.date === 'string') {
        formattedDate = new Date(data.date).toLocaleDateString();
      } else {
        formattedDate = 'Unknown Date';
      }

      blogs.push({
        id: docSnapshot.id,
        title: data.title || '',
        excerpt: data.excerpt || '',
        image: data.image || 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=800',
        category: data.category || 'Uncategorized',
        author: data.author || 'Unknown Author',
        date: formattedDate,
        readTime: data.readTime || '5 min read',
        tags: data.tags || [],
        content: data.content || '',
        status: data.status,
        isDeleted: data.isDeleted
      });
    });

    return blogs;
  } catch (error) {
    console.error('Error fetching blog posts by category:', error);
    return [];
  }
};

// Add a new blog post (for admin use)
export const addBlogPost = async (blogPost) => {
  try {
    const blogCollection = collection(db, BLOG_COLLECTION);
    const docRef = await addDoc(blogCollection, {
      title: blogPost.title || '',
      excerpt: blogPost.excerpt || '',
      date: blogPost.date || new Date().toLocaleDateString(),
      author: blogPost.author || 'Admin',
      content: blogPost.content || '',
      category: blogPost.category || 'Uncategorized',
      image: blogPost.image || '',
      readTime: blogPost.readTime || '5 min read',
      tags: blogPost.tags || [],
      status: 'active',
      isDeleted: false,
      createdAt: Timestamp.now()
    });

    return docRef.id;
  } catch (error) {
    console.error('Error adding blog post:', error);
    return null;
  }
};

// Project Interface (JSDoc for JavaScript)
/**
 * @typedef {Object} Project
 * @property {string} id
 * @property {string} title
 * @property {string} location
 * @property {string} country
 * @property {string} crop
 * @property {string} image
 * @property {string} date
 * @property {string} status
 * @property {string} description
 * @property {string[]} outcomes
 * @property {Object} impact
 * @property {number} impact.farmers
 * @property {number} impact.hectares
 * @property {string} impact.increase
 * @property {boolean} [isDeleted]
 * @property {Date} [createdAt]
 */

// Get all projects
export const getAllProjects = async () => {
  try {
    const projectCollection = collection(db, PROJECT_COLLECTION);
    const projectQuery = query(projectCollection, orderBy('createdAt', 'desc'));
    const projectSnapshot = await getDocs(projectQuery);

    const projects = [];
    projectSnapshot.forEach((docSnapshot) => {
      const data = docSnapshot.data();

      // Only include non-deleted projects
      if (!data.isDeleted) {
        projects.push({
          id: docSnapshot.id,
          title: data.title || '',
          location: data.location || '',
          country: data.country || '',
          crop: data.crop || '',
          image: data.image || 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800',
          date: data.date || '',
          status: data.status || 'ongoing',
          description: data.description || '',
          outcomes: data.outcomes || [],
          impact: data.impact || { farmers: 0, hectares: 0, increase: '0%' },
          isDeleted: data.isDeleted
        });
      }
    });

    return projects;
  } catch (error) {
    console.error('Error fetching projects:', error);
    return [];
  }
};

// Get single project by ID
export const getProjectById = async (id) => {
  try {
    const projectDoc = doc(db, PROJECT_COLLECTION, id);
    const projectSnapshot = await getDoc(projectDoc);

    if (projectSnapshot.exists()) {
      const data = projectSnapshot.data();

      // Check if project is not deleted
      if (!data.isDeleted) {
        return {
          id: projectSnapshot.id,
          title: data.title || '',
          location: data.location || '',
          country: data.country || '',
          crop: data.crop || '',
          image: data.image || 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800',
          date: data.date || '',
          status: data.status || 'ongoing',
          description: data.description || '',
          outcomes: data.outcomes || [],
          impact: data.impact || { farmers: 0, hectares: 0, increase: '0%' },
          isDeleted: data.isDeleted
        };
      }
    }

    return null;
  } catch (error) {
    console.error('Error fetching project:', error);
    return null;
  }
};

// Get projects by status
export const getProjectsByStatus = async (status) => {
  try {
    const projectCollection = collection(db, PROJECT_COLLECTION);
    const projectQuery = query(
      projectCollection,
      where('status', '==', status),
      where('isDeleted', '==', false),
      orderBy('createdAt', 'desc')
    );
    const projectSnapshot = await getDocs(projectQuery);

    const projects = [];
    projectSnapshot.forEach((docSnapshot) => {
      const data = docSnapshot.data();

      projects.push({
        id: docSnapshot.id,
        title: data.title || '',
        location: data.location || '',
        country: data.country || '',
        crop: data.crop || '',
        image: data.image || 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800',
        date: data.date || '',
        status: data.status || 'ongoing',
        description: data.description || '',
        outcomes: data.outcomes || [],
        impact: data.impact || { farmers: 0, hectares: 0, increase: '0%' },
        isDeleted: data.isDeleted
      });
    });

    return projects;
  } catch (error) {
    console.error('Error fetching projects by status:', error);
    return [];
  }
};

// Add a new project (for admin use)
export const addProject = async (project) => {
  try {
    const projectCollection = collection(db, PROJECT_COLLECTION);
    const docRef = await addDoc(projectCollection, {
      title: project.title || '',
      location: project.location || '',
      country: project.country || '',
      crop: project.crop || '',
      image: project.image || '',
      date: project.date || '',
      status: project.status || 'ongoing',
      description: project.description || '',
      outcomes: project.outcomes || [],
      impact: project.impact || { farmers: 0, hectares: 0, increase: '0%' },
      isDeleted: false,
      createdAt: Timestamp.now()
    });

    return docRef.id;
  } catch (error) {
    console.error('Error adding project:', error);
    return null;
  }
};
